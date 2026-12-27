/**
 * Android shell polish: Material theme, Play Billing permission, edge-to-edge safe areas.
 * Run after `npx cap sync` (via npm run cap:sync).
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const manifestPath = join(root, "android/app/src/main/AndroidManifest.xml");
const stringsPath = join(root, "android/app/src/main/res/values/strings.xml");
const stylesPath = join(root, "android/app/src/main/res/values/styles.xml");
const colorsPath = join(root, "android/app/src/main/res/values/colors.xml");
const buildGradlePath = join(root, "android/app/build.gradle");
const variablesGradlePath = join(root, "android/variables.gradle");
const mainActivityPath = join(
  root,
  "android/app/src/main/java/com/skyface/mypasswordvault/MainActivity.java",
);
const launcherBgPath = join(
  root,
  "android/app/src/main/res/values/ic_launcher_background.xml",
);

const BRAND_LAUNCHER_BG = "#0071E3";

const colorsXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="colorPrimary">#42424A</color>
    <color name="colorPrimaryDark">#121216</color>
    <color name="colorAccent">#42424A</color>
    <color name="brandGradientTop">#2997FF</color>
    <color name="brandGradientBottom">#0058B0</color>
    <color name="splashBackground">#2997FF</color>
</resources>
`;

const stylesXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>

    <style name="AppTheme" parent="Theme.AppCompat.DayNight.NoActionBar">
        <item name="colorPrimary">@color/colorPrimary</item>
        <item name="colorPrimaryDark">@color/colorPrimaryDark</item>
        <item name="colorAccent">@color/colorAccent</item>
        <item name="android:statusBarColor">@android:color/transparent</item>
        <item name="android:navigationBarColor">@android:color/transparent</item>
        <item name="android:windowLightStatusBar">true</item>
        <item name="android:windowDrawsSystemBarBackgrounds">true</item>
        <item name="android:windowLayoutInDisplayCutoutMode">shortEdges</item>
    </style>

    <style name="AppTheme.NoActionBar" parent="AppTheme">
        <item name="windowActionBar">false</item>
        <item name="windowNoTitle">true</item>
        <item name="android:background">@null</item>
    </style>

    <style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">
        <item name="android:background">@drawable/splash</item>
        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>
    </style>

    <style name="AutofillPicker" parent="@android:style/Theme.DeviceDefault.Light.Dialog.NoActionBar.MinWidth">
        <item name="android:windowCloseOnTouchOutside">true</item>
    </style>
</resources>
`;

function ensureColors() {
  mkdirSync(join(root, "android/app/src/main/res/values"), { recursive: true });
  writeFileSync(colorsPath, colorsXml);
  console.log("patch-android-shell: wrote colors.xml");
}

function ensureStyles() {
  writeFileSync(stylesPath, stylesXml);
  console.log("patch-android-shell: wrote styles.xml (Material / NoActionBar)");
}

function patchLauncherBackground() {
  if (!existsSync(launcherBgPath)) return;
  let xml = readFileSync(launcherBgPath, "utf8");
  const next = xml.replace(
    /<color name="ic_launcher_background">[^<]+<\/color>/,
    `<color name="ic_launcher_background">${BRAND_LAUNCHER_BG}</color>`,
  );
  if (next !== xml) {
    writeFileSync(launcherBgPath, next);
    console.log("patch-android-shell: updated ic_launcher_background");
  }
}

function patchManifest() {
  if (!existsSync(manifestPath)) {
    console.log("patch-android-shell: AndroidManifest.xml not found – skip");
    return;
  }

  let xml = readFileSync(manifestPath, "utf8");
  let changed = false;

  if (!xml.includes("com.android.vending.BILLING")) {
    xml = xml.replace(
      /(<uses-permission android:name="android.permission.INTERNET" \/>)/,
      `$1\n    <uses-permission android:name="com.android.vending.BILLING" />`,
    );
    changed = true;
    console.log("patch-android-shell: added BILLING permission");
  }

  if (xml.includes('android:theme="@style/AppTheme"')) {
    xml = xml.replace(
      /android:theme="@style\/AppTheme"/,
      'android:theme="@style/AppTheme.NoActionBar"',
    );
    changed = true;
    console.log("patch-android-shell: application theme → NoActionBar");
  }

  if (!xml.includes('android:name="asset_statements"')) {
    xml = xml.replace(
      /(<application[\s\S]*?>)/,
      `$1\n\n        <meta-data\n            android:name="asset_statements"\n            android:resource="@string/asset_statements" />`,
    );
    changed = true;
    console.log("patch-android-shell: added asset_statements meta-data");
  }

  if (!xml.includes('android:screenOrientation="portrait"')) {
    xml = xml.replace(
      /(android:name="\.MainActivity")/,
      `$1\n            android:screenOrientation="portrait"`,
    );
    changed = true;
    console.log("patch-android-shell: locked MainActivity to portrait");
  }

  if (changed) writeFileSync(manifestPath, xml);
}

function patchStrings() {
  if (!existsSync(stringsPath)) return;
  let xml = readFileSync(stringsPath, "utf8");
  if (xml.includes('name="asset_statements"')) return;
  xml = xml.replace(
    /<\/resources>/,
    `    <string name="asset_statements" translatable="false">[{\n        \\"include\\": \\"https://mypasswordvault.app/.well-known/assetlinks.json\\"\n    }]</string>\n</resources>`,
  );
  writeFileSync(stringsPath, xml);
  console.log("patch-android-shell: added asset_statements to strings.xml");
}

const mainActivitySource = `package com.skyface.mypasswordvault;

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
`;

function patchBuildGradleWebkit() {
  if (existsSync(variablesGradlePath)) {
    let vars = readFileSync(variablesGradlePath, "utf8");
    if (!vars.includes("androidxCredentialsVersion")) {
      vars = vars.replace(
        /(androidxWebkitVersion\s*=\s*['"][^'"]+['"])/,
        `$1\n    androidxCredentialsVersion = '1.5.0'`,
      );
      writeFileSync(variablesGradlePath, vars);
      console.log("patch-android-shell: added androidxCredentialsVersion to variables.gradle");
    }
  }
  if (!existsSync(buildGradlePath)) return;
  let gradle = readFileSync(buildGradlePath, "utf8");
  let changed = false;
  if (!gradle.includes("androidx.webkit:webkit")) {
    const needle =
      'implementation "androidx.core:core-splashscreen:$coreSplashScreenVersion"';
    if (gradle.includes(needle)) {
      gradle = gradle.replace(
        needle,
        `${needle}\n    implementation "androidx.webkit:webkit:$androidxWebkitVersion"`,
      );
      changed = true;
      console.log("patch-android-shell: added androidx.webkit dependency");
    }
  }
  if (!gradle.includes("androidx.credentials:credentials:")) {
    const needle =
      'implementation "androidx.webkit:webkit:$androidxWebkitVersion"';
    if (gradle.includes(needle)) {
      gradle = gradle.replace(
        needle,
        `${needle}\n    implementation "androidx.credentials:credentials:$androidxCredentialsVersion"\n    implementation "androidx.credentials:credentials-play-services-auth:$androidxCredentialsVersion"`,
      );
      changed = true;
      console.log("patch-android-shell: added androidx.credentials dependencies");
    }
  }
  if (changed) writeFileSync(buildGradlePath, gradle);
}

function patchMainActivity() {
  if (!existsSync(mainActivityPath)) return;
  const current = readFileSync(mainActivityPath, "utf8");
  if (
    current.includes("pushSafeAreaInsets") &&
    current.includes("getDisplayMetrics().density") &&
    current.includes("__mpvAndroidKeyboardOverlap") &&
    current.includes("setAppearanceLightNavigationBars") &&
    current.includes("preLoadWebView") &&
    current.includes("AndroidPasskeyPlugin") &&
    current.includes("VaultAutofillPlugin") &&
    current.includes("FLAG_SECURE")
  ) {
    return;
  }
  writeFileSync(mainActivityPath, mainActivitySource);
  console.log("patch-android-shell: updated MainActivity (WebAuthn + dp safe area insets)");
}

if (!existsSync(join(root, "android"))) {
  console.log("patch-android-shell: android/ not found – skip");
  process.exit(0);
}

ensureColors();
ensureStyles();
patchLauncherBackground();
patchManifest();
patchStrings();
patchBuildGradleWebkit();
patchMainActivity();
