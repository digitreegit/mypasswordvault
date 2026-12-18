package com.skyface.mypasswordvault;

import android.os.Bundle;
import android.view.View;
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

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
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
        super.load();
        enableWebAuthn();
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

    /** Forward system bar / cutout insets as CSS dp vars (Android WebView env() is often 0). */
    private void applySafeAreaInsets() {
        if (getBridge() == null) return;
        WebView webView = getBridge().getWebView();
        if (webView == null) return;

        ViewCompat.setOnApplyWindowInsetsListener(webView, (v, windowInsets) -> {
            Insets bars = windowInsets.getInsets(WindowInsetsCompat.Type.systemBars());
            Insets nav = windowInsets.getInsets(WindowInsetsCompat.Type.navigationBars());
            Insets cutout = windowInsets.getInsets(WindowInsetsCompat.Type.displayCutout());
            float density = Math.max(1f, getResources().getDisplayMetrics().density);
            lastInsetTop = Math.round(Math.max(bars.top, cutout.top) / density);
            lastInsetBottom = Math.round(
                Math.max(Math.max(bars.bottom, nav.bottom), cutout.bottom) / density
            );
            lastInsetLeft = Math.round(Math.max(bars.left, cutout.left) / density);
            lastInsetRight = Math.round(Math.max(bars.right, cutout.right) / density);

            pushSafeAreaInsets(webView);
            return windowInsets;
        });
        ViewCompat.requestApplyInsets(webView);
        webView.postDelayed(() -> pushSafeAreaInsets(webView), 350);
        webView.postDelayed(() -> pushSafeAreaInsets(webView), 1200);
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
                + "px');";

        webView.post(() -> webView.evaluateJavascript(js, null));
    }

    private void enableWebAuthn() {
        if (getBridge() == null) return;
        WebView webView = getBridge().getWebView();
        if (webView == null) return;
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_AUTHENTICATION)) {
            WebSettingsCompat.setWebAuthenticationSupport(
                webView.getSettings(),
                WebSettingsCompat.WEB_AUTHENTICATION_SUPPORT_FOR_APP
            );
        }
    }
}
