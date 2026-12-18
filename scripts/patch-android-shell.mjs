/**
 * Android shell polish: Material theme, Play Billing permission, edge-to-edge safe areas.
 * Run after `npx cap sync` (via npm run cap:sync).
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const manifestPath = join(root, "android/app/src/main/AndroidManifest.xml");
const stylesPath = join(root, "android/app/src/main/res/values/styles.xml");
const colorsPath = join(root, "android/app/src/main/res/values/colors.xml");
const buildGradlePath = join(root, "android/app/build.gradle");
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

  if (changed) writeFileSync(manifestPath, xml);
}

const mainActivitySource = `package com.skyface.mypasswordvault;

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
`;

function patchBuildGradleWebkit() {
  if (!existsSync(buildGradlePath)) return;
  let gradle = readFileSync(buildGradlePath, "utf8");
  if (gradle.includes("androidx.webkit:webkit")) return;
  const needle =
    'implementation "androidx.core:core-splashscreen:$coreSplashScreenVersion"';
  if (!gradle.includes(needle)) {
    console.log("patch-android-shell: build.gradle layout changed – add webkit manually");
    return;
  }
  gradle = gradle.replace(
    needle,
    `${needle}\n    implementation "androidx.webkit:webkit:$androidxWebkitVersion"`,
  );
  writeFileSync(buildGradlePath, gradle);
  console.log("patch-android-shell: added androidx.webkit dependency");
}

function patchMainActivity() {
  if (!existsSync(mainActivityPath)) return;
  const current = readFileSync(mainActivityPath, "utf8");
  if (
    current.includes("pushSafeAreaInsets") &&
    current.includes("getDisplayMetrics().density") &&
    current.includes("setAppearanceLightNavigationBars") &&
    current.includes("enableWebAuthn")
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
patchBuildGradleWebkit();
patchMainActivity();
