package com.skyface.mypasswordvault;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.view.autofill.AutofillManager;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Lets the vault WebView hand its logins to the Android autofill service. */
@CapacitorPlugin(name = "VaultAutofill")
public class VaultAutofillPlugin extends Plugin {

    @PluginMethod
    public void status(PluginCall call) {
        call.resolve(currentStatus());
    }

    @PluginMethod
    public void save(PluginCall call) {
        JSArray logins = call.getArray("logins");
        if (logins == null || Build.VERSION.SDK_INT < Build.VERSION_CODES.P || !AutofillStore.isSupported(getContext())) {
            call.reject("Autofill is not available on this device");
            return;
        }
        try {
            AutofillStore.save(getContext(), logins.toString());
            call.resolve(currentStatus());
        } catch (Exception e) {
            // Leaves nothing half-written behind, and never logs the logins.
            AutofillStore.clear(getContext());
            call.reject("Could not store logins for autofill");
        }
    }

    @PluginMethod
    public void clear(PluginCall call) {
        AutofillStore.clear(getContext());
        call.resolve(currentStatus());
    }

    @PluginMethod
    public void openSettings(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            call.reject("Autofill is not available on this device");
            return;
        }
        Intent choose = new Intent(Settings.ACTION_REQUEST_SET_AUTOFILL_SERVICE)
            .setData(Uri.parse("package:" + getContext().getPackageName()));
        try {
            getActivity().startActivity(choose);
        } catch (ActivityNotFoundException e) {
            getActivity().startActivity(new Intent(Settings.ACTION_SETTINGS));
        }
        call.resolve();
    }

    @PluginMethod
    public void openChromeSettings(PluginCall call) {
        Intent settings = new Intent(Intent.ACTION_APPLICATION_PREFERENCES)
            .addCategory(Intent.CATEGORY_DEFAULT)
            .addCategory(Intent.CATEGORY_APP_BROWSER)
            .addCategory(Intent.CATEGORY_PREFERENCE)
            .setPackage("com.android.chrome")
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try {
            getActivity().startActivity(settings);
            call.resolve();
        } catch (ActivityNotFoundException e) {
            call.reject("Chrome is not installed");
        }
    }

    private JSObject currentStatus() {
        boolean selected = false;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            AutofillManager manager = getContext().getSystemService(AutofillManager.class);
            selected = manager != null && manager.hasEnabledAutofillServices();
        }
        JSObject status = new JSObject();
        status.put("supported", AutofillStore.isSupported(getContext()));
        status.put("enabled", AutofillStore.isEnabled(getContext()));
        status.put("systemEnabled", selected);
        return status;
    }
}
