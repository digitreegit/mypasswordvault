import type { DecryptedEntry } from "./vault";

export const EXTENSION_BRIDGE_CHANNEL = "mpv-extension-bridge-v1";

export type ExtensionAutofillEntry = {
  id: string;
  site: string;
  url: string;
  username: string;
  password: string;
};

/** `null` while still looking for the extension. */
export type ExtensionState = { present: boolean; autofillEnabled: boolean } | null;

type BridgeMessage = {
  channel?: string;
  source?: string;
  type?: string;
  autofillEnabled?: boolean;
};

function isVaultHost(hostname: string): boolean {
  return (
    hostname === "mypasswordvault.app" ||
    hostname === "localhost" ||
    hostname === "127.0.0.1"
  );
}

export function canUseBrowserExtensionBridge(): boolean {
  if (typeof window === "undefined") return false;
  return isVaultHost(window.location.hostname);
}

export function autofillEntriesFromVault(entries: DecryptedEntry[]): ExtensionAutofillEntry[] {
  return entries
    .filter((entry) => entry.password)
    .map((entry) => ({
      id: entry.id,
      site: entry.site,
      url: entry.url,
      username: entry.username,
      password: entry.password,
    }));
}

export function postVaultBridgeMessage(
  type: "hello" | "lock" | "sync" | "set-autofill",
  payload?: unknown,
): void {
  if (!canUseBrowserExtensionBridge()) return;
  window.postMessage(
    { channel: EXTENSION_BRIDGE_CHANNEL, source: "mpv-vault", type, payload },
    window.location.origin,
  );
}

/** Watch for the extension; also reports when autofill is switched on or off in its popup. */
export function subscribeExtensionState(onChange: (state: ExtensionState) => void): () => void {
  if (!canUseBrowserExtensionBridge()) {
    onChange({ present: false, autofillEnabled: false });
    return () => undefined;
  }

  let present = false;
  const onMessage = (event: MessageEvent<BridgeMessage>) => {
    if (event.source !== window || event.origin !== window.location.origin) return;
    const data = event.data;
    if (data?.channel !== EXTENSION_BRIDGE_CHANNEL || data.source !== "mpv-extension") return;
    if (data.type !== "present") return;
    present = true;
    onChange({ present: true, autofillEnabled: data.autofillEnabled !== false });
  };

  window.addEventListener("message", onMessage);
  postVaultBridgeMessage("hello");
  const timers = [300, 1200].map((ms) =>
    window.setTimeout(() => {
      if (!present) postVaultBridgeMessage("hello");
    }, ms),
  );
  timers.push(
    window.setTimeout(() => {
      if (!present) onChange({ present: false, autofillEnabled: false });
    }, 2000),
  );

  return () => {
    window.removeEventListener("message", onMessage);
    for (const id of timers) window.clearTimeout(id);
  };
}
