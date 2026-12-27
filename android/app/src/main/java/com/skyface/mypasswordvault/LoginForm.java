package com.skyface.mypasswordvault;

import android.app.assist.AssistStructure;
import android.content.Intent;
import android.os.Build;
import android.text.InputType;
import android.util.Pair;
import android.view.View;
import android.view.ViewStructure;
import android.view.autofill.AutofillId;
import androidx.annotation.RequiresApi;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;

/** The login fields on screen, and the site or app that will receive what is filled in. */
@RequiresApi(Build.VERSION_CODES.O)
final class LoginForm {
    /**
     * Only these report the real address of the page. Any other app can claim to show any site,
     * so there the user picks the login and confirms it.
     */
    private static final Set<String> BROWSERS = new HashSet<>(Arrays.asList(
        "com.android.chrome", "com.chrome.beta", "com.chrome.dev", "com.chrome.canary",
        "org.mozilla.firefox", "org.mozilla.firefox_beta", "org.mozilla.fenix", "org.mozilla.focus",
        "com.microsoft.emmx", "com.sec.android.app.sbrowser", "com.sec.android.app.sbrowser.beta",
        "com.brave.browser", "com.opera.browser", "com.opera.mini.native", "com.vivaldi.browser",
        "com.duckduckgo.mobile.android", "com.naver.whale", "com.kiwibrowser.browser"
    ));
    private static final Pattern USER_HINT = Pattern.compile("user|e-?mail|login|account|phone|아이디|이메일");
    private static final Pattern NOT_USER = Pattern.compile("search|url|otp|one.?time|captcha|coupon|cc-|card");

    String packageName;
    /** Host of the web page; null in ordinary apps and in browsers we do not know. */
    String host;
    boolean http;
    AutofillId usernameId;
    AutofillId passwordId;

    private AutofillId textBeforePassword;
    private String webDomain;
    private String webScheme;

    static LoginForm find(AssistStructure structure) {
        LoginForm form = new LoginForm();
        form.packageName = structure.getActivityComponent().getPackageName();
        for (int i = 0; i < structure.getWindowNodeCount(); i++) {
            form.visit(structure.getWindowNodeAt(i).getRootViewNode());
        }
        if (form.usernameId == null && form.passwordId != null) form.usernameId = form.textBeforePassword;
        if (form.usernameId == null && form.passwordId == null) return null;
        if (BROWSERS.contains(form.packageName) && form.webDomain != null) {
            form.host = form.webDomain.toLowerCase(Locale.ROOT);
            form.http = "http".equals(form.webScheme);
        }
        return form;
    }

    private void visit(AssistStructure.ViewNode node) {
        if (node.getVisibility() != View.VISIBLE) return;
        // One fill must not mix pages, for example a login inside an advert's frame.
        String domain = node.getWebDomain();
        if (domain != null && !domain.isEmpty()) {
            if (passwordId == null && usernameId == null) {
                webDomain = domain;
                webScheme = Build.VERSION.SDK_INT >= Build.VERSION_CODES.P ? node.getWebScheme() : null;
            } else if (webDomain != null && !domain.equals(webDomain)) {
                return;
            }
        }
        AutofillId id = node.getAutofillId();
        if (id != null && node.getAutofillType() == View.AUTOFILL_TYPE_TEXT && node.isEnabled()) {
            if (isPassword(node)) {
                if (passwordId == null) passwordId = id;
            } else if (passwordId == null) {
                String text = describe(node);
                if (!NOT_USER.matcher(text).find()) {
                    if (USER_HINT.matcher(text).find()) usernameId = id;
                    else if (node.getInputType() != 0 || node.getHtmlInfo() != null) textBeforePassword = id;
                }
            }
        }
        for (int i = 0; i < node.getChildCount(); i++) visit(node.getChildAt(i));
    }

    private static boolean isPassword(AssistStructure.ViewNode node) {
        String text = describe(node);
        if (text.contains("new-password") || text.contains("newpassword") || text.contains("one-time-code")) return false;
        String[] hints = node.getAutofillHints();
        if (hints != null && Arrays.asList(hints).contains(View.AUTOFILL_HINT_PASSWORD)) return true;
        if ("password".equals(attribute(node, "type"))) return true;
        int type = node.getInputType();
        int variation = type & (InputType.TYPE_MASK_CLASS | InputType.TYPE_MASK_VARIATION);
        return variation == (InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD)
            || variation == (InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_WEB_PASSWORD)
            || variation == (InputType.TYPE_CLASS_NUMBER | InputType.TYPE_NUMBER_VARIATION_PASSWORD);
    }

    private static String describe(AssistStructure.ViewNode node) {
        String[] hints = node.getAutofillHints();
        return (
            (hints == null ? "" : String.join(" ", hints)) + " " + node.getIdEntry() + " " + node.getHint() + " "
                + attribute(node, "type") + " " + attribute(node, "name") + " " + attribute(node, "id") + " "
                + attribute(node, "autocomplete")
        ).toLowerCase(Locale.ROOT);
    }

    private static String attribute(AssistStructure.ViewNode node, String name) {
        ViewStructure.HtmlInfo html = node.getHtmlInfo();
        if (html == null || html.getAttributes() == null) return "";
        for (Pair<String, String> pair : html.getAttributes()) {
            if (name.equals(pair.first)) return pair.second == null ? "" : pair.second.toLowerCase(Locale.ROOT);
        }
        return "";
    }

    void writeTo(Intent intent) {
        intent.putExtra("package", packageName);
        intent.putExtra("host", host);
        intent.putExtra("http", http);
        intent.putExtra("username", usernameId);
        intent.putExtra("password", passwordId);
    }

    @SuppressWarnings("deprecation")
    static LoginForm readFrom(Intent intent) {
        LoginForm form = new LoginForm();
        form.packageName = intent.getStringExtra("package");
        form.host = intent.getStringExtra("host");
        form.http = intent.getBooleanExtra("http", false);
        form.usernameId = intent.getParcelableExtra("username");
        form.passwordId = intent.getParcelableExtra("password");
        return form;
    }

    /** The same rule as `entryMatchesPage` in src/lib/siteMatch.ts. */
    static boolean matches(String host, boolean http, String entryDomain, boolean httpAllowed) {
        if (host == null || entryDomain == null || entryDomain.isEmpty()) return false;
        if (http && !httpAllowed) return false;
        return host.equals(entryDomain) || host.endsWith("." + entryDomain);
    }
}
