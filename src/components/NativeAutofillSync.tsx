import { useEffect } from "react";
import { clearNativeAutofill, nativeAutofillStatus, saveNativeAutofill } from "../lib/nativeAutofill";
import { isNativeApp } from "../lib/platform";
import { useVault } from "../lib/vault";

/** Keeps the device's autofill logins up to date while the vault is open. */
export function NativeAutofillSync() {
  const { status, entries } = useVault();

  useEffect(() => {
    if (!isNativeApp()) return;
    if (status === "fresh") {
      void clearNativeAutofill();
      return;
    }
    if (status !== "unlocked") return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void (async () => {
        const state = await nativeAutofillStatus();
        if (cancelled || !state.enabled) return;
        await saveNativeAutofill(entries);
      })().catch((e) => console.error("Autofill update failed", e));
    }, 600);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [status, entries]);

  return null;
}
