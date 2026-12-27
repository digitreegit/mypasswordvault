import { registerPlugin } from "@capacitor/core";
import type { DecryptedEntry } from "./vault";
import { isNativeApp } from "./platform";
import { entryTarget } from "./siteMatch";

/**
 * System autofill on Android and iOS. The native side keeps its own copy of the logins,
 * encrypted by the device's secure hardware and readable only after a fingerprint, face or
 * device PIN check, because the vault key itself never leaves this WebView.
 */
export type NativeAutofillStatus = {
  /** The device has a screen lock and an OS version that can protect the logins. */
  supported: boolean;
  /** Turned on in the app (logins are stored for autofill). */
  enabled: boolean;
  /** Chosen as the autofill service in the device settings. */
  systemEnabled: boolean;
};

type NativeLogin = {
  id: string;
  site: string;
  username: string;
  password: string;
  /** Exact host of the saved URL; empty when the entry has none. */
  host: string;
  /** Registrable domain: a page matches when its host is this or ends with `.` + this. */
  domain: string;
  httpAllowed: boolean;
};

interface VaultAutofillPlugin {
  status(): Promise<NativeAutofillStatus>;
  /** Replaces the stored logins and turns autofill on. */
  save(options: { logins: NativeLogin[] }): Promise<NativeAutofillStatus>;
  /** Deletes the stored logins and their key, and turns autofill off. */
  clear(): Promise<NativeAutofillStatus>;
  openSettings(): Promise<void>;
  /** Android only: Chrome uses Google's autofill until it is told to use the chosen service. */
  openChromeSettings(): Promise<void>;
}

const plugin = registerPlugin<VaultAutofillPlugin>("VaultAutofill");
const OFF: NativeAutofillStatus = { supported: false, enabled: false, systemEnabled: false };

export function nativeLogins(entries: readonly DecryptedEntry[]): NativeLogin[] {
  return entries
    .filter((e) => e.password)
    .map((e) => {
      const target = entryTarget(e);
      return {
        id: e.id,
        site: e.site || target?.host || "",
        username: e.username,
        password: e.password,
        host: target?.host ?? "",
        domain: target?.domain ?? "",
        httpAllowed: target?.httpAllowed ?? false,
      };
    });
}

export async function nativeAutofillStatus(): Promise<NativeAutofillStatus> {
  if (!isNativeApp()) return OFF;
  try {
    return await plugin.status();
  } catch {
    return OFF; // an app build from before autofill existed
  }
}

export async function saveNativeAutofill(entries: readonly DecryptedEntry[]): Promise<NativeAutofillStatus> {
  return plugin.save({ logins: nativeLogins(entries) });
}

/** Also called on sign-out, vault reset and restore, so no old logins stay on the device. */
export async function clearNativeAutofill(): Promise<NativeAutofillStatus> {
  if (!isNativeApp()) return OFF;
  try {
    return await plugin.clear();
  } catch {
    return OFF;
  }
}

export async function openNativeAutofillSettings(): Promise<void> {
  await plugin.openSettings();
}

export async function openChromeAutofillSettings(): Promise<void> {
  await plugin.openChromeSettings();
}
