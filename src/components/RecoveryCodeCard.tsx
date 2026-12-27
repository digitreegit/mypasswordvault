import { useState } from "react";
import { isAppError } from "../lib/errors";
import { useVault } from "../lib/vault";
import { RecoveryCodeBox } from "./RecoveryCodeBox";

/** Settings > Backup: view, download or replace the recovery code. */
export function RecoveryCodeCard() {
  const { t, status, meta, recoveryCodeAvailable, revealRecoveryCode, regenerateRecoveryCode } = useVault();
  const [code, setCode] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (status !== "unlocked") return null;

  async function run(task: () => Promise<string | null>) {
    setBusy(true);
    setError(null);
    try {
      setCode(await task());
      setConfirming(false);
    } catch (e: unknown) {
      setError(isAppError(e) ? t(e.code) : t("setup.errGeneric"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card p-5 sm:p-6 space-y-3">
      <h3 className="settings-card-title text-sm font-semibold text-ink-800">{t("recovery.title")}</h3>
      <p className="settings-card-hint text-xs text-ink-600 leading-snug">{t("recovery.settingsHint")}</p>

      {!recoveryCodeAvailable ? (
        <>
          <p className="text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-md px-3 py-2 leading-snug">
            {t("recovery.none")}
          </p>
          <button
            type="button"
            className="btn-primary text-sm"
            disabled={busy}
            onClick={() => void run(regenerateRecoveryCode)}
          >
            {t("recovery.create")}
          </button>
        </>
      ) : (
        <>
          {meta?.recoveryCreatedAt ? (
            <p className="text-xs text-ink-500">
              {t("recovery.createdOn", { date: new Date(meta.recoveryCreatedAt).toLocaleDateString() })}
            </p>
          ) : null}
          {code ? <RecoveryCodeBox code={code} createdAt={meta?.recoveryCreatedAt} /> : null}
          {confirming ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm space-y-2">
              <p className="text-amber-900 leading-snug">{t("recovery.regenerateWarn")}</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="btn-secondary text-sm flex-1"
                  disabled={busy}
                  onClick={() => setConfirming(false)}
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="button"
                  className="btn-primary text-sm flex-1"
                  disabled={busy}
                  onClick={() => void run(regenerateRecoveryCode)}
                >
                  {t("recovery.regenerate")}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                className="btn-secondary text-sm flex-1"
                disabled={busy}
                onClick={() => (code ? setCode(null) : void run(revealRecoveryCode))}
              >
                {code ? t("recovery.hide") : t("recovery.show")}
              </button>
              <button
                type="button"
                className="btn-secondary text-sm flex-1"
                disabled={busy}
                onClick={() => setConfirming(true)}
              >
                {t("recovery.regenerate")}
              </button>
            </div>
          )}
        </>
      )}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </div>
  );
}
