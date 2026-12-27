package com.skyface.mypasswordvault;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.KeyguardManager;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.service.autofill.Dataset;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.view.autofill.AutofillManager;
import android.view.autofill.AutofillValue;
import android.widget.BaseAdapter;
import android.widget.EditText;
import android.widget.ListView;
import android.widget.RemoteViews;
import android.widget.TextView;
import androidx.annotation.RequiresApi;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Checks the user with the device lock, then lets them pick the login to fill. */
@RequiresApi(Build.VERSION_CODES.P)
public class AutofillUnlockActivity extends Activity {
    private static final int REQUEST_UNLOCK = 1;

    private static final class Login {
        final String site;
        final String username;
        final String password;
        final boolean match;

        Login(JSONObject json, LoginForm form) {
            site = json.optString("site");
            username = json.optString("username");
            password = json.optString("password");
            match = LoginForm.matches(form.host, form.http, json.optString("domain"), json.optBoolean("httpAllowed"));
        }
    }

    private LoginForm form;
    private final List<Login> logins = new ArrayList<>();
    /** Section titles (String) and logins, in display order. */
    private final List<Object> rows = new ArrayList<>();
    private final RowAdapter adapter = new RowAdapter();

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setFlags(WindowManager.LayoutParams.FLAG_SECURE, WindowManager.LayoutParams.FLAG_SECURE);
        setResult(RESULT_CANCELED);
        form = LoginForm.readFrom(getIntent());
        if (savedInstanceState == null) askForUnlock();
        else finish(); // recreated by the system: start over from the login field
    }

    @SuppressWarnings("deprecation")
    private void askForUnlock() {
        KeyguardManager keyguard = getSystemService(KeyguardManager.class);
        // Shows fingerprint or face when set up, with the device PIN as the alternative.
        Intent confirm = keyguard.createConfirmDeviceCredentialIntent(
            getString(R.string.app_name),
            getString(R.string.autofill_unlock)
        );
        if (confirm == null) {
            finish();
            return;
        }
        startActivityForResult(confirm, REQUEST_UNLOCK);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != REQUEST_UNLOCK || resultCode != RESULT_OK) {
            finish();
            return;
        }
        try {
            JSONArray stored = new JSONArray(AutofillStore.read(this));
            for (int i = 0; i < stored.length(); i++) logins.add(new Login(stored.getJSONObject(i), form));
        } catch (JSONException | java.io.IOException | java.security.GeneralSecurityException e) {
            // Removing the screen lock destroys the key; the app stores a new copy at the next unlock.
            logins.clear();
        }
        showPicker();
    }

    private void showPicker() {
        setContentView(R.layout.autofill_picker);
        ((TextView) findViewById(R.id.autofill_target)).setText(targetName());
        ListView list = findViewById(R.id.autofill_list);
        TextView empty = findViewById(R.id.autofill_empty);
        empty.setText(logins.isEmpty() ? R.string.autofill_empty : R.string.autofill_nothingFound);
        list.setEmptyView(empty);
        list.setAdapter(adapter);
        list.setOnItemClickListener((parent, view, position, id) -> {
            if (rows.get(position) instanceof Login) choose((Login) rows.get(position));
        });
        EditText search = findViewById(R.id.autofill_search);
        search.setVisibility(logins.isEmpty() ? View.GONE : View.VISIBLE);
        search.addTextChangedListener(new TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence s, int start, int count, int after) {}

            @Override
            public void onTextChanged(CharSequence s, int start, int before, int count) {
                filter(s.toString());
            }

            @Override
            public void afterTextChanged(Editable s) {}
        });
        filter("");
    }

    private String targetName() {
        if (form.host != null) return form.host;
        try {
            PackageManager packages = getPackageManager();
            return packages.getApplicationLabel(packages.getApplicationInfo(form.packageName, 0)) + " (" + form.packageName + ")";
        } catch (PackageManager.NameNotFoundException e) {
            return String.valueOf(form.packageName);
        }
    }

    private void filter(String query) {
        String needle = query.trim().toLowerCase(Locale.ROOT);
        rows.clear();
        addSection(R.string.autofill_forThisSite, true, needle);
        addSection(R.string.autofill_otherLogins, false, needle);
        adapter.notifyDataSetChanged();
    }

    private void addSection(int title, boolean match, String needle) {
        boolean titled = false;
        for (Login login : logins) {
            if (login.match != match) continue;
            if (!(login.site + " " + login.username).toLowerCase(Locale.ROOT).contains(needle)) continue;
            if (!titled) rows.add(getString(title));
            titled = true;
            rows.add(login);
        }
    }

    private void choose(Login login) {
        if (login.match) {
            fill(login);
            return;
        }
        new AlertDialog.Builder(this)
            .setTitle(login.site)
            .setMessage(getString(R.string.autofill_confirm, targetName()))
            .setPositiveButton(R.string.autofill_fill, (dialog, which) -> fill(login))
            .setNegativeButton(R.string.autofill_cancel, null)
            .show();
    }

    private void fill(Login login) {
        Dataset.Builder dataset = new Dataset.Builder(new RemoteViews(getPackageName(), R.layout.autofill_row));
        if (form.usernameId != null) dataset.setValue(form.usernameId, AutofillValue.forText(login.username));
        if (form.passwordId != null) dataset.setValue(form.passwordId, AutofillValue.forText(login.password));
        setResult(RESULT_OK, new Intent().putExtra(AutofillManager.EXTRA_AUTHENTICATION_RESULT, dataset.build()));
        finish();
    }

    /** Leaving the list closes it, so it never stays open behind another app. */
    @Override
    protected void onStop() {
        super.onStop();
        if (!logins.isEmpty() && !isFinishing()) finish();
    }

    private final class RowAdapter extends BaseAdapter {
        @Override
        public int getCount() {
            return rows.size();
        }

        @Override
        public Object getItem(int position) {
            return rows.get(position);
        }

        @Override
        public long getItemId(int position) {
            return position;
        }

        @Override
        public int getViewTypeCount() {
            return 2;
        }

        @Override
        public int getItemViewType(int position) {
            return rows.get(position) instanceof Login ? 0 : 1;
        }

        @Override
        public boolean isEnabled(int position) {
            return rows.get(position) instanceof Login;
        }

        @Override
        public View getView(int position, View recycled, ViewGroup parent) {
            Object row = rows.get(position);
            LayoutInflater inflater = getLayoutInflater();
            if (row instanceof Login) {
                Login login = (Login) row;
                View view = recycled != null ? recycled : inflater.inflate(R.layout.autofill_item, parent, false);
                ((TextView) view.findViewById(R.id.autofill_item_site)).setText(login.site);
                ((TextView) view.findViewById(R.id.autofill_item_user)).setText(
                    login.username.isEmpty() ? getString(R.string.autofill_noUsername) : login.username
                );
                return view;
            }
            View view = recycled != null ? recycled : inflater.inflate(R.layout.autofill_section, parent, false);
            ((TextView) view).setText((String) row);
            return view;
        }
    }
}
