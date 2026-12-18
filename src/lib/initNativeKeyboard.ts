import { Keyboard, KeyboardResize } from "@capacitor/keyboard";
import { isKeyboardNavLocked } from "./keyboardFocusNavigation";
import {
  cancelPendingKeyboardHide,
  notifyKeyboardHide,
  notifyKeyboardShow,
} from "./keyboardSession";
import { setKeyboardInsetPx } from "./keyboardInset";
import { reflowFocusedFieldScroll } from "./nativeScrollFocus";
import { getNativePlatform, isNativeApp } from "./platform";

declare global {
  interface Window {
    __mpvAndroidKeyboardOverlap?: number;
    __mpvAndroidImeVisible?: boolean;
  }
}

let initialized = false;
let pluginKeyboardHeight = 0;
let androidKeyboardDidShow = false;
let baselineViewportHeight = 0;
let baselineViewportWidth = 0;

function updateBaselineViewport(vvKeyboardInset: number): void {
  const w = window.innerWidth;
  const h = Math.max(window.innerHeight, window.visualViewport?.height ?? 0);
  if (w !== baselineViewportWidth) {
    baselineViewportWidth = w;
    // Never overwrite baseline with an already-shrunken height if rotated while keyboard is open.
    baselineViewportHeight = pluginKeyboardHeight > 0 ? 0 : h;
    return;
  }
  if (pluginKeyboardHeight === 0 && vvKeyboardInset < 40) {
    baselineViewportHeight = Math.max(baselineViewportHeight, h);
  }
}

/**
 * Compute how many px of the current WebView viewport (`window.innerHeight`)
 * are still occluded by the keyboard.
 *
 * On iOS (`KeyboardResize.None`), the WebView never shrinks so this equals
 * `pluginKeyboardHeight`. On Android, MainActivity computes the exact screen-space
 * overlap between the WebView bottom and the IME top (`__mpvAndroidKeyboardOverlap`),
 * which is independent of resolution, DPI, nav bar style, rotation, or split-screen.
 */
function computeEffectiveKeyboardInset(vvKeyboardInset: number): number {
  if (getNativePlatform() !== "android") {
    return Math.max(vvKeyboardInset, pluginKeyboardHeight);
  }

  // Primary: exact screen-coordinate overlap reported by MainActivity.java.
  const nativeOverlap = window.__mpvAndroidKeyboardOverlap;
  if (typeof nativeOverlap === "number" && Number.isFinite(nativeOverlap)) {
    const measured = Math.max(vvKeyboardInset, Math.max(0, nativeOverlap));
    // Safety clamp: bar can never be pushed above the visible viewport.
    const maxSafe = Math.max(0, window.innerHeight - 120);
    return Math.min(measured, maxSafe);
  }

  // Fallback if MainActivity bridge hasn't fired yet.
  if (pluginKeyboardHeight <= 0) {
    return vvKeyboardInset >= 40 ? vvKeyboardInset : 0;
  }
  const webviewShrunkBy =
    baselineViewportHeight > 0
      ? Math.max(0, baselineViewportHeight - window.innerHeight)
      : 0;
  if (webviewShrunkBy >= 40) {
    return Math.max(vvKeyboardInset, Math.max(0, pluginKeyboardHeight - webviewShrunkBy));
  }
  return androidKeyboardDidShow
    ? Math.min(Math.max(vvKeyboardInset, pluginKeyboardHeight), Math.max(0, window.innerHeight - 120))
    : vvKeyboardInset;
}

/** Pin the document – iOS WKWebView shifts scroll offset when the keyboard opens. */
function pinDocumentScroll(): void {
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

function readNativeInsetBottomPx(): number {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(
    "--native-inset-bottom",
  );
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

/** Android WebView: derive nav-bar inset from visualViewport when Java inset is 0. */
function syncAndroidBottomInset(vvKeyboardInset: number): void {
  if (getNativePlatform() !== "android") return;
  if (pluginKeyboardHeight > 0 || vvKeyboardInset >= 40) return;

  const vv = window.visualViewport;
  if (!vv) return;

  const vvBottomInset = Math.max(0, window.innerHeight - vv.offsetTop - vv.height);
  const bottomInset = Math.max(readNativeInsetBottomPx(), vvBottomInset);
  if (bottomInset <= 0) return;

  document.documentElement.style.setProperty(
    "--native-inset-bottom",
    `${bottomInset}px`,
  );
  document.documentElement.style.setProperty(
    "--app-safe-bottom",
    `${bottomInset}px`,
  );
}

function syncVisualViewportVars(): void {
  const vv = window.visualViewport;
  if (!vv) return;
  document.documentElement.style.setProperty(
    "--native-vv-offset-top",
    `${vv.offsetTop}px`,
  );
  document.documentElement.style.setProperty(
    "--native-vv-height",
    `${vv.height}px`,
  );
  const vvKeyboardInset = Math.max(
    0,
    window.innerHeight - vv.offsetTop - vv.height,
  );
  updateBaselineViewport(vvKeyboardInset);
  const effectiveInset = computeEffectiveKeyboardInset(vvKeyboardInset);
  setKeyboardInsetPx(effectiveInset);
  syncAndroidBottomInset(vvKeyboardInset);
  const openHeight = Math.max(vvKeyboardInset, pluginKeyboardHeight);
  if (
    getNativePlatform() === "android" &&
    androidKeyboardDidShow &&
    window.__mpvAndroidImeVisible === false &&
    vvKeyboardInset < 40 &&
    !isKeyboardNavLocked()
  ) {
    pluginKeyboardHeight = 0;
    androidKeyboardDidShow = false;
    notifyKeyboardHide();
  } else if (openHeight >= 40) {
    notifyKeyboardShow(openHeight, effectiveInset);
  }
  pinDocumentScroll();
  reflowFocusedFieldScroll();
}

/**
 * Disable WebView resize/scroll on keyboard and compensate visualViewport pan.
 * Requires `@capacitor/keyboard` in the iOS Podfile (`npm run cap:sync`).
 */
export async function initNativeKeyboard(): Promise<void> {
  if (!isNativeApp() || initialized) return;
  initialized = true;

  syncVisualViewportVars();

  try {
    await Keyboard.setResizeMode({ mode: KeyboardResize.None });
    await Keyboard.setScroll({ isDisabled: true });
  } catch (e) {
    console.error(
      "Keyboard plugin unavailable – run npm run cap:sync so CapacitorKeyboard is linked in Xcode",
      e,
    );
  }

  pinDocumentScroll();

  const vv = window.visualViewport;
  vv?.addEventListener("resize", syncVisualViewportVars);
  vv?.addEventListener("scroll", syncVisualViewportVars);
  window.addEventListener("resize", syncVisualViewportVars);
  window.addEventListener("mpv:android-insets", syncVisualViewportVars);

  try {
    await Keyboard.addListener("keyboardWillShow", (info) => {
      pluginKeyboardHeight = info.keyboardHeight;
      androidKeyboardDidShow = false;
      syncVisualViewportVars();
      pinDocumentScroll();
    });
    await Keyboard.addListener("keyboardDidShow", (info) => {
      pluginKeyboardHeight = info.keyboardHeight;
      androidKeyboardDidShow = true;
      syncVisualViewportVars();
      pinDocumentScroll();
    });
    await Keyboard.addListener("keyboardWillHide", () => {
      if (isKeyboardNavLocked()) {
        cancelPendingKeyboardHide();
        return;
      }
      pluginKeyboardHeight = 0;
      androidKeyboardDidShow = false;
      notifyKeyboardHide();
      syncVisualViewportVars();
      pinDocumentScroll();
    });
    await Keyboard.addListener("keyboardDidHide", () => {
      if (isKeyboardNavLocked()) {
        cancelPendingKeyboardHide();
        return;
      }
      pluginKeyboardHeight = 0;
      androidKeyboardDidShow = false;
      notifyKeyboardHide();
      syncVisualViewportVars();
      pinDocumentScroll();
    });
  } catch {
    /* plugin missing */
  }
}

export function subscribeNativeKeyboardInsets(
  onChange: (keyboardHeight: number) => void,
): () => void {
  if (!isNativeApp()) return () => undefined;

  const removers: Array<() => void> = [];

  const vv = window.visualViewport;
  if (vv) {
    const onVv = () => {
      syncVisualViewportVars();
      onChange(readKeyboardInsetFromDom());
    };
    vv.addEventListener("resize", onVv);
    vv.addEventListener("scroll", onVv);
    removers.push(() => {
      vv.removeEventListener("resize", onVv);
      vv.removeEventListener("scroll", onVv);
    });
  }

  void Keyboard.addListener("keyboardWillShow", (info) => {
    pluginKeyboardHeight = info.keyboardHeight;
    androidKeyboardDidShow = false;
    syncVisualViewportVars();
    pinDocumentScroll();
  }).then((h) => {
    removers.push(() => void h.remove());
  });

  void Keyboard.addListener("keyboardDidShow", (info) => {
    pluginKeyboardHeight = info.keyboardHeight;
    androidKeyboardDidShow = true;
    syncVisualViewportVars();
    pinDocumentScroll();
  }).then((h) => {
    removers.push(() => void h.remove());
  });

  void Keyboard.addListener("keyboardWillHide", () => {
    if (isKeyboardNavLocked()) {
      cancelPendingKeyboardHide();
      return;
    }
    pluginKeyboardHeight = 0;
    androidKeyboardDidShow = false;
    notifyKeyboardHide();
    syncVisualViewportVars();
    pinDocumentScroll();
  }).then((h) => {
    removers.push(() => void h.remove());
  });

  void Keyboard.addListener("keyboardDidHide", () => {
    if (isKeyboardNavLocked()) {
      cancelPendingKeyboardHide();
      return;
    }
    pluginKeyboardHeight = 0;
    androidKeyboardDidShow = false;
    notifyKeyboardHide();
    syncVisualViewportVars();
    pinDocumentScroll();
  }).then((h) => {
    removers.push(() => void h.remove());
  });

  return () => {
    removers.forEach((remove) => remove());
  };
}

function readKeyboardInsetFromDom(): number {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(
    "--native-keyboard-inset",
  );
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}
