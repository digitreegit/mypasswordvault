package com.skyface.mypasswordvault;

import android.app.Activity;
import android.util.Log;
import androidx.annotation.NonNull;
import androidx.credentials.CreateCredentialResponse;
import androidx.credentials.CreatePublicKeyCredentialRequest;
import androidx.credentials.CreatePublicKeyCredentialResponse;
import androidx.credentials.Credential;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.GetPublicKeyCredentialOption;
import androidx.credentials.PublicKeyCredential;
import androidx.credentials.exceptions.CreateCredentialCancellationException;
import androidx.credentials.exceptions.CreateCredentialException;
import androidx.credentials.exceptions.CreateCredentialNoCreateOptionException;
import androidx.credentials.exceptions.GetCredentialCancellationException;
import androidx.credentials.exceptions.GetCredentialException;
import androidx.credentials.exceptions.NoCredentialException;
import androidx.credentials.exceptions.publickeycredential.CreatePublicKeyCredentialDomException;
import androidx.credentials.exceptions.publickeycredential.GetPublicKeyCredentialDomException;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.concurrent.Executor;
import java.util.concurrent.Executors;

@CapacitorPlugin(name = "AndroidPasskey")
public class AndroidPasskeyPlugin extends Plugin {

    private static final String TAG = "MPVPasskey";
    private final Executor executor = Executors.newSingleThreadExecutor();

    @PluginMethod
    public void create(PluginCall call) {
        String requestJson = call.getString("requestJson");
        if (requestJson == null || requestJson.isEmpty()) {
            call.reject("Missing requestJson", "InvalidArgument");
            return;
        }
        Activity activity = getActivity();
        if (activity == null) {
            call.reject("Activity unavailable", "NotAllowedError");
            return;
        }

        CredentialManager credentialManager = CredentialManager.create(activity);
        CreatePublicKeyCredentialRequest request = new CreatePublicKeyCredentialRequest(
            requestJson
        );

        credentialManager.createCredentialAsync(
            activity,
            request,
            null,
            executor,
            new CredentialManagerCallback<CreateCredentialResponse, CreateCredentialException>() {
                @Override
                public void onResult(CreateCredentialResponse result) {
                    if (result instanceof CreatePublicKeyCredentialResponse) {
                        String responseJson =
                            ((CreatePublicKeyCredentialResponse) result)
                                .getRegistrationResponseJson();
                        JSObject ret = new JSObject();
                        ret.put("responseJson", responseJson);
                        call.resolve(ret);
                    } else {
                        Log.w(TAG, "Unexpected create response: " + result.getClass().getName());
                        call.reject("Unexpected credential response", "UnknownError");
                    }
                }

                @Override
                public void onError(@NonNull CreateCredentialException e) {
                    String domName = mapCreateExceptionCode(e);
                    String msg = e.getMessage() != null ? e.getMessage() : e.getClass().getSimpleName();
                    Log.w(TAG, "create failed [" + domName + "] " + e.getClass().getName() + ": " + msg, e);
                    call.reject(msg, domName);
                }
            }
        );
    }

    @PluginMethod
    public void get(PluginCall call) {
        String requestJson = call.getString("requestJson");
        if (requestJson == null || requestJson.isEmpty()) {
            call.reject("Missing requestJson", "InvalidArgument");
            return;
        }
        Activity activity = getActivity();
        if (activity == null) {
            call.reject("Activity unavailable", "NotAllowedError");
            return;
        }

        CredentialManager credentialManager = CredentialManager.create(activity);
        GetPublicKeyCredentialOption option = new GetPublicKeyCredentialOption(requestJson);
        GetCredentialRequest request = new GetCredentialRequest.Builder()
            .addCredentialOption(option)
            .build();

        credentialManager.getCredentialAsync(
            activity,
            request,
            null,
            executor,
            new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                @Override
                public void onResult(GetCredentialResponse result) {
                    Credential credential = result.getCredential();
                    if (credential instanceof PublicKeyCredential) {
                        String responseJson =
                            ((PublicKeyCredential) credential).getAuthenticationResponseJson();
                        JSObject ret = new JSObject();
                        ret.put("responseJson", responseJson);
                        call.resolve(ret);
                    } else {
                        Log.w(TAG, "Unexpected get credential: " + credential.getClass().getName());
                        call.reject("Unexpected credential type", "UnknownError");
                    }
                }

                @Override
                public void onError(@NonNull GetCredentialException e) {
                    String domName = mapGetExceptionCode(e);
                    String msg = e.getMessage() != null ? e.getMessage() : e.getClass().getSimpleName();
                    Log.w(TAG, "get failed [" + domName + "] " + e.getClass().getName() + ": " + msg, e);
                    call.reject(msg, domName);
                }
            }
        );
    }

    private static String mapDomErrorType(String type) {
        if (type == null) return "UnknownError";
        if (type.contains("NOT_ALLOWED_ERROR")) return "NotAllowedError";
        if (type.contains("INVALID_STATE_ERROR")) return "InvalidStateError";
        if (type.contains("NOT_SUPPORTED_ERROR")) return "NotSupportedError";
        if (type.contains("SECURITY_ERROR")) return "SecurityError";
        if (type.contains("ABORT_ERROR")) return "AbortError";
        if (type.contains("TIMEOUT_ERROR")) return "TimeoutError";
        if (type.contains("CONSTRAINT_ERROR")) return "ConstraintError";
        if (type.contains("DATA_ERROR")) return "DataError";
        return "UnknownError";
    }

    private static String mapCreateExceptionCode(CreateCredentialException e) {
        if (e instanceof CreateCredentialCancellationException) {
            return "NotAllowedError";
        }
        if (e instanceof CreateCredentialNoCreateOptionException) {
            return "NotSupportedError";
        }
        if (e instanceof CreatePublicKeyCredentialDomException) {
            return mapDomErrorType(
                ((CreatePublicKeyCredentialDomException) e).getDomError().getType()
            );
        }
        return "UnknownError";
    }

    private static String mapGetExceptionCode(GetCredentialException e) {
        if (e instanceof GetCredentialCancellationException) {
            return "NotAllowedError";
        }
        if (e instanceof NoCredentialException) {
            return "NotAllowedError";
        }
        if (e instanceof GetPublicKeyCredentialDomException) {
            return mapDomErrorType(
                ((GetPublicKeyCredentialDomException) e).getDomError().getType()
            );
        }
        return "UnknownError";
    }
}
