import { useCallback, useEffect, useId, useState } from "react";
import {
  postVaultBridgeMessage,
  subscribeExtensionState,
  type ExtensionState,
} from "../lib/extensionBridge";
import { extensionStoreForBrowser, isMobileBrowser } from "../lib/extensionStores";
import {
  clearNativeAutofill,
  nativeAutofillStatus,
  openChromeAutofillSettings,
  openNativeAutofillSettings,
  saveNativeAutofill,
  type NativeAutofillStatus,
} from "../lib/nativeAutofill";
import { getNativePlatform, isNativeApp } from "../lib/platform";
import { useVault } from "../lib/vault";

function Toggle({
  label,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (next: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4">
      <span id={id} className="text-sm font-medium text-ink-800">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={id}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
          checked ? "bg-accent-600" : "bg-ink-300"
        }`}
      >
        <span
          aria-hidden
          className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-[1.375rem]" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}

/** Install prompt shared by onboarding and Settings. */
export function ExtensionInstall({ state }: { state: ExtensionState }) {
  const { t } = useVault();
  const store = extensionStoreForBrowser();
  if (state === null) {
    return <p className="text-sm text-ink-500">{t("settings.extensionChecking")}</p>;
  }
  if (state.present) {
    return (
      <p className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
        {t("setup.extFound")}
      </p>
    );
  }
  if (!store.url) {
    return (
      <p className="rounded-md border border-ink-200 bg-ink-50 px-3 py-2 text-sm text-ink-700 leading-snug">
        {t("setup.extSoon", { browser: store.browser })}
      </p>
    );
  }
  return (
    <a
      className="btn-secondary btn-l w-full inline-flex items-center justify-center"
      href={store.url}
      target="_blank"
      rel="noopener noreferrer"
    >
      {t("setup.extInstall", { browser: store.browser })}
    </a>
  );
}

function WebAutofill() {
  const { t } = useVault();
  const [state, setState] = useState<ExtensionState>(null);
  useEffect(() => subscribeExtensionState(setState), []);

  return (
    <>
      <p className="settings-card-hint text-xs text-ink-600 leading-snug">{t("autofill.webHint")}</p>
      {state?.present ? (
        <Toggle
          label={t("autofill.toggle")}
          checked={state.autofillEnabled}
          onChange={(enabled) => {
            setState({ present: true, autofillEnabled: enabled });
            postVaultBridgeMessage("set-autofill", { enabled });
          }}
        />
      ) : (
        <ExtensionInstall state={state} />
      )}
    </>
  );
}

/** Autofill switch for the phone app; also used as an onboarding step. */
export function NativeAutofill({ entriesReady = true }: { entriesReady?: boolean }) {
  const { t, entries } = useVault();
  const [state, setState] = useState<NativeAutofillStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  const refresh = useCallback(() => void nativeAutofillStatus().then(setState), []);

  // Returning from the device settings: show whether the service was chosen there.
  useEffect(() => {
    refresh();
    const onVisible = () => {
      if (!document.hidden) refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [refresh]);

  async function toggle(next: boolean) {
    setBusy(true);
    setError(false);
    try {
      setState(next ? await saveNativeAutofill(entriesReady ? entries : []) : await clearNativeAutofill());
    } catch {
      setError(true);
      refresh();
    } finally {
      setBusy(false);
    }
  }

  if (!state) return null;
  if (!state.supported) {
    return <p className="text-sm text-ink-600 leading-snug">{t("autofill.unsupported")}</p>;
  }
  return (
    <div className="space-y-3">
      <Toggle label={t("autofill.toggle")} checked={state.enabled} disabled={busy} onChange={(v) => void toggle(v)} />
      {state.enabled && !state.systemEnabled ? (
        <div className="space-y-3 rounded-md border border-amber-200 bg-amber-50 px-3 py-3">
          <p className="text-sm text-amber-900 leading-snug">{t("autofill.systemOff")}</p>
          <button
            type="button"
            className="btn-secondary text-sm w-full"
            onClick={() => void openNativeAutofillSettings()}
          >
            {t("autofill.openSettings")}
          </button>
        </div>
      ) : null}
      {state.enabled && state.systemEnabled ? (
        <>
          <p className="text-sm text-emerald-700">{t("autofill.ready")}</p>
          {getNativePlatform() === "android" ? (
            <div className="space-y-2">
              <p className="text-xs text-ink-600 leading-snug">{t("autofill.chromeHint")}</p>
              <button
                type="button"
                className="btn-secondary text-sm w-full"
                onClick={() => void openChromeAutofillSettings().catch(() => undefined)}
              >
                {t("autofill.openChrome")}
              </button>
            </div>
          ) : null}
        </>
      ) : null}
      {error ? <p className="text-sm text-red-600">{t("errors.autofillFailed")}</p> : null}
    </div>
  );
}

/** Settings > General. The switch applies to this browser or this device only. */
export function AutofillCard() {
  const { t } = useVault();
  const native = isNativeApp();
  if (!native && isMobileBrowser()) return null;
  return (
    <div className="card p-5 sm:p-6 space-y-3">
      <h3 className="settings-card-title text-sm font-semibold text-ink-800">{t("autofill.title")}</h3>
      {native ? (
        <>
          <p className="settings-card-hint text-xs text-ink-600 leading-snug">{t("autofill.nativeHint")}</p>
          <NativeAutofill />
        </>
      ) : (
        <WebAutofill />
      )}
    </div>
  );
}
