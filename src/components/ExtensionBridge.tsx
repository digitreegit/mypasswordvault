import { useEffect, useRef } from "react";
import { isNativeApp } from "../lib/platform";
import { useVault } from "../lib/vault";
import {
  autofillEntriesFromVault,
  canUseBrowserExtensionBridge,
  postVaultBridgeMessage,
  subscribeExtensionState,
} from "../lib/extensionBridge";

/**
 * Keeps the browser extension in step with the web vault. Locking the vault or signing out
 * locks the extension too. Closing the tab does not: the extension then locks itself after
 * the vault's auto-lock time.
 */
export function ExtensionBridge() {
  const { status, entries, autoLockMinutes } = useVault();
  const leavingRef = useRef(false);
  const connectedRef = useRef(false);
  const latest = useRef({ status, entries, autoLockMinutes });
  latest.current = { status, entries, autoLockMinutes };

  const enabled = !isNativeApp() && canUseBrowserExtensionBridge();

  const pushRef = useRef(() => {
    const now = latest.current;
    if (!connectedRef.current || leavingRef.current) return;
    if (now.status === "unlocked") {
      postVaultBridgeMessage("sync", {
        autoLockMinutes: now.autoLockMinutes,
        entries: autofillEntriesFromVault(now.entries),
      });
    } else if (now.status !== "loading") {
      postVaultBridgeMessage("lock");
    }
  });

  useEffect(() => {
    if (!enabled) return;
    // Runs before the vault's own unload handler, which clears the page's session.
    const onLeave = () => {
      leavingRef.current = true;
      // Still here a moment later: the navigation was cancelled.
      window.setTimeout(() => {
        leavingRef.current = false;
        pushRef.current();
      }, 1500);
    };
    window.addEventListener("beforeunload", onLeave, { capture: true });
    const stop = subscribeExtensionState((state) => {
      const connected = state?.present === true && state.autofillEnabled;
      if (connected && !connectedRef.current) {
        connectedRef.current = true;
        // A freshly loaded, still locked tab must not end a session another tab opened.
        if (latest.current.status === "unlocked") pushRef.current();
      }
      connectedRef.current = connected;
    });
    return () => {
      stop();
      window.removeEventListener("beforeunload", onLeave, { capture: true });
      if (!leavingRef.current) postVaultBridgeMessage("lock");
    };
  }, [enabled]);

  const wasUnlocked = useRef(false);
  useEffect(() => {
    if (!enabled) return;
    if (status === "unlocked") {
      wasUnlocked.current = true;
      pushRef.current();
    } else if (wasUnlocked.current) {
      wasUnlocked.current = false;
      pushRef.current();
    }
  }, [enabled, status, entries, autoLockMinutes]);

  return null;
}
