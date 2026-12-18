import React, { useMemo, useState } from "react";
import { useVault } from "../lib/vault";
import { passwordStrengthScore } from "../lib/passwordGenerator";
import { Eye, EyeOff } from "./Icons";
import { ScreenHeader } from "./ScreenHeader";
import { AppShell } from "./AppShell";
import { NativePinnedAppShell } from "./NativePinnedAppShell";
import { isAppError } from "../lib/errors";
import { getNativePlatform, isNativeApp } from "../lib/platform";

/** Default idle lock; change later in Settings. */
const DEFAULT_AUTO_LOCK_MINUTES = 5;

type TFn = (key: string, vars?: Record<string, string | number>) => string;

function formatSetupError(e: unknown, t: TFn): string {
  if (isAppError(e)) {
    const msg = t(e.code);
    if (import.meta.env.DEV && e.detail) {
      return `${msg} (${e.detail})`;
    }
    return msg;
  }
  return (e as Error)?.message ?? t("setup.errGeneric");
}

export function SetupScreen() {
  const {
    setup,
    finalizeEnrollment,
    locale,
    setLocale,
    t,
  } = useVault();
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [showMasterPw, setShowMasterPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const brandHomeHref = isNativeApp() ? undefined : "/";
  const strengthScore = useMemo(() => passwordStrengthScore(pw), [pw]);

  async function handleCreateVault() {
    setError(null);
    if (pw.length < 10) {
      setError(t("setup.errMin"));
      return;
    }
    if (pw !== pw2) {
      setError(t("setup.errMismatch"));
      return;
    }
    setBusy(true);
    try {
      await setup(pw, DEFAULT_AUTO_LOCK_MINUTES);
      await finalizeEnrollment();
    } catch (e: unknown) {
      setError(formatSetupError(e, t));
    } finally {
      setBusy(false);
    }
  }

  const setupHeader = (
    <ScreenHeader
      brandName={t("app.brandName")}
      pageTitle={t("setup.pageTitle")}
      hideTitle
      locale={locale}
      onLocaleChange={(l) => void setLocale(l)}
      languageAriaLabel={t("settings.language")}
      brandHomeHref={brandHomeHref}
      brandHomeAriaLabel={brandHomeHref ? t("auth.brandHomeAria") : undefined}
      className="mb-0"
    />
  );

  const setupBody = (
    <>
      <div className="setup-shell-intro mt-4 mb-5 space-y-1">
        <h1 className="font-sans text-xl font-semibold text-ink-900 tracking-tight">
          {t("setup.pageTitle")}
        </h1>
        <p className="text-sm text-ink-500 leading-snug">{t("setup.subtitle")}</p>
      </div>
      <div className="space-y-4">
        <div>
          <label className="label">{t("setup.masterPw")}</label>
          <div className="relative">
            <input
              type={showMasterPw ? "text" : "password"}
              className={`input pr-12 ${showMasterPw ? "font-mono [font-feature-settings:'zero']" : ""}`}
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              placeholder={t("setup.placeholderMin")}
              autoFocus
              spellCheck={false}
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="new-password"
            />
            <button
              type="button"
              className="absolute right-1 top-1/2 -translate-y-1/2 p-2 rounded-md text-ink-400 hover:text-accent-600"
              onClick={() => setShowMasterPw((v) => !v)}
              aria-label={showMasterPw ? t("vault.hide") : t("vault.show")}
            >
              {showMasterPw ? <EyeOff /> : <Eye />}
            </button>
          </div>
          <div className="mt-1 flex items-center gap-2 text-xs">
            <div className="flex-1 h-1.5 rounded bg-ink-100 overflow-hidden">
              <div
                className={[
                  "h-full transition-all",
                  strengthScore <= 1
                    ? "bg-red-400"
                    : strengthScore === 2
                      ? "bg-yellow-400"
                      : strengthScore === 3
                        ? "bg-green-400"
                        : "bg-emerald-500",
                ].join(" ")}
                style={{ width: `${(strengthScore / 4) * 100}%` }}
              />
            </div>
            <span className="text-ink-500 w-20 text-right shrink-0">
              {t(`strength.${strengthScore}`)}
            </span>
          </div>
        </div>
        <div>
          <label className="label">{t("setup.masterPwConfirm")}</label>
          <div className="relative">
            <input
              type={showConfirmPw ? "text" : "password"}
              className={`input pr-12 ${showConfirmPw ? "font-mono [font-feature-settings:'zero']" : ""}`}
              value={pw2}
              onChange={(e) => setPw2(e.target.value)}
              spellCheck={false}
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="new-password"
            />
            <button
              type="button"
              className="absolute right-1 top-1/2 -translate-y-1/2 p-2 rounded-md text-ink-400 hover:text-accent-600"
              onClick={() => setShowConfirmPw((v) => !v)}
              aria-label={showConfirmPw ? t("vault.hide") : t("vault.show")}
            >
              {showConfirmPw ? <EyeOff /> : <Eye />}
            </button>
          </div>
        </div>
        {error && <div className="text-sm text-red-600">{error}</div>}
        <button
          className="btn-primary btn-l w-full"
          onClick={() => void handleCreateVault()}
          disabled={busy}
        >
          {busy ? t("setup.creating") : t("setup.createVault")}
        </button>
        <p className="text-xs text-ink-500 leading-snug">
          {getNativePlatform() === "android"
            ? t("setup.laterSecurityHintAndroid")
            : t("setup.laterSecurityHint")}
        </p>
      </div>
    </>
  );

  if (isNativeApp()) {
    return (
      <NativePinnedAppShell header={setupHeader}>
        {setupBody}
      </NativePinnedAppShell>
    );
  }

  return (
    <AppShell wide variant="landing">
      {setupHeader}
      {setupBody}
    </AppShell>
  );
}
