package com.skyface.mypasswordvault;

import android.content.pm.ApplicationInfo;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebView;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import androidx.webkit.WebSettingsCompat;
import androidx.webkit.WebViewFeature;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private int lastInsetTop = 0;
    private int lastInsetBottom = 0;
    private int lastInsetLeft = 0;
    private int lastInsetRight = 0;
    private int lastKeyboardOverlap = 0;
    private boolean lastImeVisible = false;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(AndroidPasskeyPlugin.class);
        registerPlugin(VaultAutofillPlugin.class);
        super.onCreate(savedInstanceState);
        // Keeps passwords out of screenshots, screen recordings and the recent-apps preview.
        boolean debuggable = (getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
        if (!debuggable) {
            getWindow().setFlags(WindowManager.LayoutParams.FLAG_SECURE, WindowManager.LayoutParams.FLAG_SECURE);
        }
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        View decor = getWindow().getDecorView();
        WindowInsetsControllerCompat controller =
            WindowCompat.getInsetsController(getWindow(), decor);
        if (controller != null) {
            controller.setAppearanceLightStatusBars(true);
            controller.setAppearanceLightNavigationBars(true);
        }
    }

    @Override
    protected void load() {
        // Configure WebAuthn BEFORE Bridge.create() calls webView.loadUrl(appUrl).
        WebView preLoadWebView = findViewById(com.getcapacitor.android.R.id.webview);
        enableWebAuthn(preLoadWebView);
        super.load();
        if (getBridge() != null) {
            enableWebAuthn(getBridge().getWebView());
        }
        applySafeAreaInsets();
    }

    @Override
    public void onResume() {
        super.onResume();
        if (getBridge() != null && getBridge().getWebView() != null) {
            WebView webView = getBridge().getWebView();
            pushSafeAreaInsets(webView);
            ViewCompat.requestApplyInsets(webView);
        }
    }

    /** Forward system bar / cutout insets and exact WebView-vs-IME overlap as CSS dp vars. */
    private void applySafeAreaInsets() {
        if (getBridge() == null) return;
        WebView webView = getBridge().getWebView();
        if (webView == null) return;

        ViewCompat.setOnApplyWindowInsetsListener(webView, (v, windowInsets) -> {
            updateInsetsAndOverlap(webView, windowInsets);
            return windowInsets;
        });
        webView.addOnLayoutChangeListener(
            (v, left, top, right, bottom, oldLeft, oldTop, oldRight, oldBottom) -> {
                if (top != oldTop || bottom != oldBottom || left != oldLeft || right != oldRight) {
                    WindowInsetsCompat rootInsets = ViewCompat.getRootWindowInsets(webView);
                    if (rootInsets != null) {
                        updateInsetsAndOverlap(webView, rootInsets);
                    }
                }
            }
        );
        ViewCompat.requestApplyInsets(webView);
        webView.postDelayed(() -> pushSafeAreaInsets(webView), 350);
        webView.postDelayed(() -> pushSafeAreaInsets(webView), 1200);
    }

    private void updateInsetsAndOverlap(WebView webView, WindowInsetsCompat windowInsets) {
        Insets bars = windowInsets.getInsets(WindowInsetsCompat.Type.systemBars());
        Insets nav = windowInsets.getInsets(WindowInsetsCompat.Type.navigationBars());
        Insets cutout = windowInsets.getInsets(WindowInsetsCompat.Type.displayCutout());
        boolean imeVisible = windowInsets.isVisible(WindowInsetsCompat.Type.ime());
        int imeBottomPx = imeVisible
            ? windowInsets.getInsets(WindowInsetsCompat.Type.ime()).bottom
            : 0;
        float density = Math.max(1f, getResources().getDisplayMetrics().density);

        lastInsetTop = Math.round(Math.max(bars.top, cutout.top) / density);
        lastInsetBottom = imeVisible
            ? 0
            : Math.round(
                Math.max(Math.max(bars.bottom, nav.bottom), cutout.bottom) / density
            );
        lastInsetLeft = Math.round(Math.max(bars.left, cutout.left) / density);
        lastInsetRight = Math.round(Math.max(bars.right, cutout.right) / density);
        lastImeVisible = imeVisible;

        // Ground-truth overlap between WebView's actual bottom and the IME's actual top
        // in screen coordinates – independent of resolution, DPI, nav bar, or split-screen.
        int overlapPx = 0;
        if (imeVisible && imeBottomPx > 0 && webView.getHeight() > 0) {
            View rootView = getWindow().getDecorView();
            int[] rootLoc = new int[2];
            int[] webLoc = new int[2];
            rootView.getLocationOnScreen(rootLoc);
            webView.getLocationOnScreen(webLoc);
            int keyboardTopPx = rootLoc[1] + rootView.getHeight() - imeBottomPx;
            int webViewBottomPx = webLoc[1] + webView.getHeight();
            overlapPx = Math.max(0, webViewBottomPx - keyboardTopPx);
        }
        lastKeyboardOverlap = Math.round(overlapPx / density);

        pushSafeAreaInsets(webView);
    }

    private void pushSafeAreaInsets(WebView webView) {
        String js =
            "document.documentElement.style.setProperty('--native-inset-top','"
                + lastInsetTop
                + "px');"
                + "document.documentElement.style.setProperty('--native-inset-bottom','"
                + lastInsetBottom
                + "px');"
                + "document.documentElement.style.setProperty('--native-inset-left','"
                + lastInsetLeft
                + "px');"
                + "document.documentElement.style.setProperty('--native-inset-right','"
                + lastInsetRight
                + "px');"
                + "document.documentElement.style.setProperty('--app-safe-top','"
                + lastInsetTop
                + "px');"
                + "document.documentElement.style.setProperty('--app-safe-bottom','"
                + lastInsetBottom
                + "px');"
                + "document.documentElement.style.setProperty('--app-safe-left','"
                + lastInsetLeft
                + "px');"
                + "document.documentElement.style.setProperty('--app-safe-right','"
                + lastInsetRight
                + "px');"
                + "window.__mpvAndroidKeyboardOverlap="
                + lastKeyboardOverlap
                + ";window.__mpvAndroidImeVisible="
                + (lastImeVisible ? "true" : "false")
                + ";window.dispatchEvent(new Event('mpv:android-insets'));";

        webView.post(() -> webView.evaluateJavascript(js, null));
    }

    private void enableWebAuthn(WebView webView) {
        if (webView == null) return;
        boolean supported = WebViewFeature.isFeatureSupported(
            WebViewFeature.WEB_AUTHENTICATION
        );
        if (supported) {
            WebSettingsCompat.setWebAuthenticationSupport(
                webView.getSettings(),
                WebSettingsCompat.WEB_AUTHENTICATION_SUPPORT_FOR_APP
            );
            int mode = WebSettingsCompat.getWebAuthenticationSupport(
                webView.getSettings()
            );
            Log.i("MPVWebAuthn", "enabled mode=" + mode);
        } else {
            Log.w("MPVWebAuthn", "WEB_AUTHENTICATION feature not supported");
        }
    }
}
