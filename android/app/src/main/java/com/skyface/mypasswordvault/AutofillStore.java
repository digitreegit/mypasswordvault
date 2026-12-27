package com.skyface.mypasswordvault;

import android.app.KeyguardManager;
import android.content.Context;
import android.os.Build;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.AtomicFile;
import androidx.annotation.RequiresApi;
import java.io.ByteArrayOutputStream;
import java.io.DataInputStream;
import java.io.DataOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.KeyFactory;
import java.security.KeyPairGenerator;
import java.security.KeyStore;
import java.security.PrivateKey;
import java.security.PublicKey;
import java.security.spec.MGF1ParameterSpec;
import java.security.spec.X509EncodedKeySpec;
import java.util.Arrays;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.OAEPParameterSpec;
import javax.crypto.spec.PSource;
import javax.crypto.spec.SecretKeySpec;

/**
 * The logins autofill may use, encrypted on this device.
 *
 * <p>A random AES key encrypts the file and an RSA key in the Android Keystore wraps that AES
 * key. Writing needs only the public key. Reading needs the private key, which the secure
 * hardware releases for a few seconds after a fingerprint, face or device PIN check.
 */
final class AutofillStore {
    private static final String KEY_ALIAS = "mpv-autofill-v1";
    private static final String FILE_NAME = "autofill-v1.bin";
    private static final int AUTH_VALID_SECONDS = 10;
    private static final int IV_BYTES = 12;
    private static final int TAG_BITS = 128;

    private AutofillStore() {}

    static boolean isSupported(Context context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P) return false;
        KeyguardManager keyguard = context.getSystemService(KeyguardManager.class);
        return keyguard != null && keyguard.isDeviceSecure();
    }

    static boolean isEnabled(Context context) {
        return file(context).exists();
    }

    // Not included in device backups; the key could not be restored anyway.
    private static File file(Context context) {
        return new File(context.getNoBackupFilesDir(), FILE_NAME);
    }

    @RequiresApi(Build.VERSION_CODES.P)
    static synchronized void save(Context context, String json) throws GeneralSecurityException, IOException {
        KeyGenerator generator = KeyGenerator.getInstance("AES");
        generator.init(256);
        SecretKey dataKey = generator.generateKey();

        Cipher aes = Cipher.getInstance("AES/GCM/NoPadding");
        aes.init(Cipher.ENCRYPT_MODE, dataKey);
        byte[] plain = json.getBytes(StandardCharsets.UTF_8);
        byte[] encrypted = aes.doFinal(plain);
        Arrays.fill(plain, (byte) 0);

        Cipher rsa = rsaCipher(Cipher.ENCRYPT_MODE, publicKey());
        byte[] wrapped = rsa.doFinal(dataKey.getEncoded());

        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        DataOutputStream out = new DataOutputStream(bytes);
        out.writeInt(wrapped.length);
        out.write(wrapped);
        out.write(aes.getIV());
        out.write(encrypted);

        AtomicFile target = new AtomicFile(file(context));
        FileOutputStream stream = target.startWrite();
        try {
            stream.write(bytes.toByteArray());
            target.finishWrite(stream);
        } catch (IOException e) {
            target.failWrite(stream);
            throw e;
        }
    }

    /** Throws `UserNotAuthenticatedException` unless the user just passed the device check. */
    static synchronized String read(Context context) throws GeneralSecurityException, IOException {
        byte[] raw = new AtomicFile(file(context)).readFully();
        DataInputStream in = new DataInputStream(new java.io.ByteArrayInputStream(raw));
        int wrappedLength = in.readInt();
        if (wrappedLength <= 0 || wrappedLength > 1024) throw new IOException("Damaged autofill file");
        byte[] wrapped = new byte[wrappedLength];
        in.readFully(wrapped);
        byte[] iv = new byte[IV_BYTES];
        in.readFully(iv);
        int offset = 4 + wrappedLength + IV_BYTES;

        KeyStore store = keyStore();
        PrivateKey key = (PrivateKey) store.getKey(KEY_ALIAS, null);
        if (key == null) throw new IOException("Autofill key is missing");
        byte[] dataKey = rsaCipher(Cipher.DECRYPT_MODE, key).doFinal(wrapped);

        Cipher aes = Cipher.getInstance("AES/GCM/NoPadding");
        aes.init(Cipher.DECRYPT_MODE, new SecretKeySpec(dataKey, "AES"), new GCMParameterSpec(TAG_BITS, iv));
        Arrays.fill(dataKey, (byte) 0);
        return new String(aes.doFinal(raw, offset, raw.length - offset), StandardCharsets.UTF_8);
    }

    static synchronized void clear(Context context) {
        new AtomicFile(file(context)).delete();
        try {
            keyStore().deleteEntry(KEY_ALIAS);
        } catch (GeneralSecurityException | IOException ignored) {
            // Without the file the key protects nothing.
        }
    }

    private static KeyStore keyStore() throws GeneralSecurityException, IOException {
        KeyStore store = KeyStore.getInstance("AndroidKeyStore");
        store.load(null);
        return store;
    }

    private static Cipher rsaCipher(int mode, java.security.Key key) throws GeneralSecurityException {
        Cipher cipher = Cipher.getInstance("RSA/ECB/OAEPWithSHA-256AndMGF1Padding");
        // The Keystore supports only SHA-1 for the mask function.
        cipher.init(mode, key, new OAEPParameterSpec("SHA-256", "MGF1", MGF1ParameterSpec.SHA1, PSource.PSpecified.DEFAULT));
        return cipher;
    }

    @RequiresApi(Build.VERSION_CODES.P)
    private static PublicKey publicKey() throws GeneralSecurityException, IOException {
        KeyStore store = keyStore();
        if (store.getCertificate(KEY_ALIAS) == null || store.getKey(KEY_ALIAS, null) == null) {
            KeyGenParameterSpec.Builder spec =
                new KeyGenParameterSpec.Builder(KEY_ALIAS, KeyProperties.PURPOSE_DECRYPT)
                    .setKeySize(2048)
                    .setDigests(KeyProperties.DIGEST_SHA256, KeyProperties.DIGEST_SHA1)
                    .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_RSA_OAEP)
                    .setUserAuthenticationRequired(true);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                spec.setUserAuthenticationParameters(
                    AUTH_VALID_SECONDS,
                    KeyProperties.AUTH_BIOMETRIC_STRONG | KeyProperties.AUTH_DEVICE_CREDENTIAL
                );
            } else {
                spec.setUserAuthenticationValidityDurationSeconds(AUTH_VALID_SECONDS);
            }
            KeyPairGenerator generator =
                KeyPairGenerator.getInstance(KeyProperties.KEY_ALGORITHM_RSA, "AndroidKeyStore");
            generator.initialize(spec.build());
            generator.generateKeyPair();
            store = keyStore();
        }
        // A copy outside the Keystore, because encrypting must not need a fingerprint.
        byte[] encoded = store.getCertificate(KEY_ALIAS).getPublicKey().getEncoded();
        return KeyFactory.getInstance("RSA").generatePublic(new X509EncodedKeySpec(encoded));
    }
}
