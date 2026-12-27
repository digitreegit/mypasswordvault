import {
  decryptBytes,
  decryptString,
  DEFAULT_PBKDF2_ITERATIONS,
  deriveKey,
  deriveKeyBytes,
  encryptBytes,
  encryptString,
  fromBase64,
  importAesGcmKey,
  LEGACY_PBKDF2_ITERATIONS,
  newSalt,
  randomBytes,
  toBase64,
  VERIFIER_PLAINTEXT,
} from "./crypto";
import { AppError } from "./errors";
import type { VaultMeta } from "./storage";

export function isAuthV2(meta: VaultMeta): boolean {
  return meta.authVersion === 2 && typeof meta.passwordWrap === "string";
}

/** Iteration count to use when decrypting a vault: stored value, or legacy default. */
export function metaPbkdf2Iterations(meta: VaultMeta): number {
  const stored = meta.pbkdf2Iterations;
  return typeof stored === "number" && Number.isFinite(stored) && stored > 0
    ? stored
    : LEGACY_PBKDF2_ITERATIONS;
}

export async function createAuthV2Material(masterPassword: string) {
  const salt = newSalt();
  const iterations = DEFAULT_PBKDF2_ITERATIONS;
  const passwordKey = await deriveKey(masterPassword, salt, iterations);
  const dataKeyBytes = randomBytes(32);
  const dataKey = await importAesGcmKey(dataKeyBytes);
  const passwordWrap = await encryptBytes(passwordKey, dataKeyBytes);
  return { salt, passwordKey, dataKey, dataKeyBytes, passwordWrap, iterations };
}

/**
 * Wrap an existing data key with a new master password. The data key and its verifier do
 * not change, so entries stay readable and other devices keep syncing the same vault.
 */
export async function rewrapWithMasterPassword(
  masterPassword: string,
  dataKeyBytes: Uint8Array,
): Promise<Required<Pick<VaultMeta, "authVersion" | "salt" | "pbkdf2Iterations" | "passwordWrap" | "masterChangedAt">>> {
  const salt = newSalt();
  const passwordKey = await deriveKey(masterPassword, salt, DEFAULT_PBKDF2_ITERATIONS);
  return {
    authVersion: 2,
    salt: toBase64(salt),
    pbkdf2Iterations: DEFAULT_PBKDF2_ITERATIONS,
    passwordWrap: await encryptBytes(passwordKey, dataKeyBytes),
    masterChangedAt: Date.now(),
  };
}

export async function dataKeyFromMasterPassword(
  meta: VaultMeta,
  masterPassword: string
): Promise<{ dataKey: CryptoKey; dataKeyBytes: Uint8Array | null }> {
  const salt = fromBase64(meta.salt);
  if (isAuthV2(meta)) {
    const passwordKey = await deriveKey(masterPassword, salt, metaPbkdf2Iterations(meta));
    const dataKeyBytes = await decryptBytes(passwordKey, meta.passwordWrap!);
    const dataKey = await importAesGcmKey(dataKeyBytes);
    return { dataKey, dataKeyBytes };
  }
  // Legacy vaults: the password-derived key is the data key itself.
  const dataKeyBytes = await deriveKeyBytes(masterPassword, salt, metaPbkdf2Iterations(meta));
  return { dataKey: await importAesGcmKey(dataKeyBytes), dataKeyBytes };
}

/**
 * The typed password first, then forms that differ only by input artifacts:
 * whitespace added by keyboards/autofill, iOS Smart Punctuation (’ “ ” –),
 * or Unicode composition that varies between devices and keyboards.
 */
function masterPasswordCandidates(masterPassword: string): string[] {
  const bases = [masterPassword, masterPassword.trim()];
  const plain = masterPassword
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"');
  bases.push(plain, plain.replace(/\u2014/g, "--"), plain.replace(/\u2014/g, "-"));
  const forms = bases.flatMap((p) => [p, p.normalize("NFC"), p.normalize("NFD")]);
  return [...new Set(forms)].filter((p) => p.length > 0);
}

async function tryMasterPassword(
  meta: VaultMeta,
  masterPassword: string,
): Promise<{ dataKey: CryptoKey; dataKeyBytes: Uint8Array | null } | null> {
  try {
    const { dataKey, dataKeyBytes } = await dataKeyFromMasterPassword(
      meta,
      masterPassword,
    );
    const verified = await decryptString(dataKey, meta.verifier);
    if (verified === VERIFIER_PLAINTEXT) return { dataKey, dataKeyBytes };
    dataKeyBytes?.fill(0);
  } catch {
    // AES-GCM authentication failure: this password does not open the vault.
  }
  return null;
}

export async function assertMasterPassword(
  meta: VaultMeta,
  masterPassword: string
): Promise<{ dataKey: CryptoKey; dataKeyBytes: Uint8Array | null }> {
  for (const candidate of masterPasswordCandidates(masterPassword)) {
    const result = await tryMasterPassword(meta, candidate);
    if (result) return result;
  }
  throw new AppError("errors.wrongMaster");
}

export async function wrapDataKeyWithPrf(
  prfBytes: Uint8Array,
  dataKeyRaw: Uint8Array
): Promise<string> {
  const prfKey = await importAesGcmKey(prfBytes);
  return encryptBytes(prfKey, dataKeyRaw);
}

export async function dataKeyFromPrfWrap(
  prfBytes: Uint8Array,
  passkeyDataKeyWrap: string
): Promise<{ dataKey: CryptoKey; dataKeyBytes: Uint8Array }> {
  const prfKey = await importAesGcmKey(prfBytes);
  const dataKeyBytes = await decryptBytes(prfKey, passkeyDataKeyWrap);
  const dataKey = await importAesGcmKey(dataKeyBytes);
  return { dataKey, dataKeyBytes };
}
