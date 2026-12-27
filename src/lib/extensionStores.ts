export type ExtensionStore = { browser: string; url: string | null };

/**
 * Store listings for the browser extension. Fill in each URL once the listing is live;
 * until then the app says the extension is not in the store yet instead of a dead link.
 */
const STORE_URLS = {
  chrome: null,
  edge: null,
  firefox: null,
  safari: null,
} as Record<"chrome" | "edge" | "firefox" | "safari", string | null>;

export function extensionStoreForBrowser(ua = navigator.userAgent): ExtensionStore {
  if (/Firefox\//.test(ua)) return { browser: "Firefox", url: STORE_URLS.firefox };
  if (/Edg\//.test(ua)) return { browser: "Edge", url: STORE_URLS.edge ?? STORE_URLS.chrome };
  if (/Chrome\/|Chromium\//.test(ua)) {
    // Brave, Opera, Vivaldi and Arc install from the Chrome Web Store.
    const brave = "brave" in navigator;
    const browser = brave ? "Brave" : /OPR\//.test(ua) ? "Opera" : "Chrome";
    return { browser, url: STORE_URLS.chrome };
  }
  if (/Safari\//.test(ua)) return { browser: "Safari", url: STORE_URLS.safari };
  return { browser: "Chrome", url: STORE_URLS.chrome };
}

/** Phones and tablets fill through the system autofill service instead. */
export function isMobileBrowser(ua = navigator.userAgent): boolean {
  return /iPhone|iPad|iPod|Android/.test(ua) ||
    (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}
