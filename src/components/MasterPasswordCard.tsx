import { useState } from "react";
import { isAppError } from "../lib/errors";
import { useVault } from "../lib/vault";
import { PasswordField } from "./NewPasswordField";

/** Settings > Security: change the master password without re-encrypting the vault. */
export function MasterPasswordCard() {
  const { t, changeMasterPassword } = useVault();
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  function close() {
    setOpen(false);
    setCurrent("");
    setNext("");
    setAgain("");
    setError(null);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (next !== again) {
      setError(t("setup.errMismatch"));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await changeMasterPassword(current, next);
      close();
      setDone(true);
      window.setTimeout(() => setDone(false), 4000);
    } catch (err: unknown) {
      setError(isAppError(err) ? t(err.code) : t("setup.errGeneric"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card p-5 sm:p-6 space-y-3">
      <h3 className="settings-card-title text-sm font-semibold text-ink-800">{t("setup.masterPw")}</h3>
      <p className="settings-card-hint text-xs text-ink-600 leading-snug">{t("master.changeHint")}</p>
      {open ? (
        <form className="space-y-4" onSubmit={(e) => void submit(e)}>
          <PasswordField
            label={t("master.currentPw")}
            value={current}
            onChange={setCurrent}
            autoComplete="current-password"
            autoFocus
          />
          <PasswordField
            label={t("master.newPw")}
            value={next}
            onChange={setNext}
            autoComplete="new-password"
            strength
          />
          <PasswordField
            label={t("setup.masterPwConfirm")}
            value={again}
            onChange={setAgain}
            autoComplete="new-password"
          />
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <div className="flex gap-2">
            <button type="button" className="btn-secondary text-sm flex-1" disabled={busy} onClick={close}>
              {t("common.cancel")}
            </button>
            <button
              type="submit"
              className="btn-primary text-sm flex-1"
              disabled={busy || !current || !next || !again}
            >
              {t("master.changeTitle")}
            </button>
          </div>
        </form>
      ) : (
        <button
          type="button"
          className="btn-secondary text-sm"
          onClick={() => {
            setDone(false);
            setOpen(true);
          }}
        >
          {t("master.changeTitle")}
        </button>
      )}
      {done ? (
        <p role="status" className="text-sm text-emerald-700">{t("master.done")}</p>
      ) : null}
    </div>
  );
}
