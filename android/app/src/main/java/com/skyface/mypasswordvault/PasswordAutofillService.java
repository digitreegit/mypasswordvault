package com.skyface.mypasswordvault;

import android.app.PendingIntent;
import android.app.assist.AssistStructure;
import android.content.Intent;
import android.os.Build;
import android.os.CancellationSignal;
import android.service.autofill.AutofillService;
import android.service.autofill.Dataset;
import android.service.autofill.FillCallback;
import android.service.autofill.FillContext;
import android.service.autofill.FillRequest;
import android.service.autofill.FillResponse;
import android.service.autofill.SaveCallback;
import android.service.autofill.SaveRequest;
import android.widget.RemoteViews;
import androidx.annotation.NonNull;
import androidx.annotation.RequiresApi;
import java.util.List;

/**
 * Offers one "My Password Vault" row under login fields. Nothing is decrypted here: tapping the
 * row opens {@link AutofillUnlockActivity}, which checks the user and lets them pick a login.
 */
@RequiresApi(Build.VERSION_CODES.O)
public class PasswordAutofillService extends AutofillService {
    private static int requestCode = 0;

    @Override
    public void onFillRequest(
        @NonNull FillRequest request,
        @NonNull CancellationSignal cancellationSignal,
        @NonNull FillCallback callback
    ) {
        if (!AutofillStore.isSupported(this) || !AutofillStore.isEnabled(this)) {
            callback.onSuccess(null);
            return;
        }
        List<FillContext> contexts = request.getFillContexts();
        AssistStructure structure = contexts.get(contexts.size() - 1).getStructure();
        LoginForm form = LoginForm.find(structure);
        if (form == null || getPackageName().equals(form.packageName)) {
            callback.onSuccess(null);
            return;
        }

        Intent unlock = new Intent(this, AutofillUnlockActivity.class);
        form.writeTo(unlock);
        // Mutable because the system adds the screen's structure; the explicit class keeps it ours.
        int flags = PendingIntent.FLAG_CANCEL_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) flags |= PendingIntent.FLAG_MUTABLE;
        PendingIntent pending = PendingIntent.getActivity(this, ++requestCode, unlock, flags);

        RemoteViews row = new RemoteViews(getPackageName(), R.layout.autofill_row);
        Dataset.Builder dataset = new Dataset.Builder(row).setAuthentication(pending.getIntentSender());
        if (form.usernameId != null) dataset.setValue(form.usernameId, null);
        if (form.passwordId != null) dataset.setValue(form.passwordId, null);
        callback.onSuccess(new FillResponse.Builder().addDataset(dataset.build()).build());
    }

    @Override
    public void onSaveRequest(@NonNull SaveRequest request, @NonNull SaveCallback callback) {
        callback.onSuccess();
    }
}
