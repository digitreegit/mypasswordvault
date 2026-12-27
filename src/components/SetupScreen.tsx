import React, { useEffect, useState } from "react";
import { useVault } from "../lib/vault";
import { ScreenHeader } from "./ScreenHeader";
import { AppShell } from "./AppShell";
import { NativePinnedAppShell } from "./NativePinnedAppShell";
import { Check } from "./Icons";
import { ExtensionInstall, NativeAutofill } from "./AutofillCard";
import { PasswordField } from "./NewPasswordField";
import { RecoveryCodeBox } from "./RecoveryCodeBox";
import { subscribeExtensionState, type ExtensionState } from "../lib/extensionBridge";
import { isMobileBrowser } from "../lib/extensionStores";
import { isAppError } from "../lib/errors";
import { getNativePlatform, isNativeApp } from "../lib/platform";

/** Default idle lock; change later in Settings. */
const DEFAULT_AUTO_LOCK_MINUTES = 5;

type TFn = (key: string, vars?: Record<string, string | number>) => string;
type Step = "password" | "autofill" | "recovery";

function formatSetupError(e: unknown, t: TFn): string {
  if (isAppError(e)) {
    const msg = t(e.code);
    return import.meta.env.DEV && e.detail ? `${msg} (${e.detail})` : msg;
  }
  return (e as Error)?.message ?? t("setup.errGeneric");
}

function Stepper({ steps, current, t }: { steps: { id: Step; label: string }[]; current: Step; t: TFn }) {
  const at = steps.findIndex((s) => s.id === current);
  return (
    <nav aria-label={t("setup.stepperAria")} className="mt-5 mb-6">
      <ol className="flex items-start">
        {steps.map((step, i) => {
          const done = i < at;
          const active = i === at;
          return (
            <li
              key={step.id}
              className="relative flex flex-1 flex-col items-center min-w-0"
              aria-current={active ? "step" : undefined}
            >
              {i > 0 ? (
                <span
                  aria-hidden
                  className={`absolute top-3 right-1/2 h-px -translate-y-1/2 ${i <= at ? "bg-ink-300" : "bg-ink-200"}`}
                  style={{ width: "calc(100% - 1.5rem)", marginRight: "0.75rem" }}
                />
              ) : null}
              <span
                className={`relative z-[1] flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                  active ? "bg-accent-600 text-white" : "bg-ink-100 text-ink-500"
                }`}
              >
                {done ? <Check className="ui-icon-xs" aria-hidden /> : i + 1}
              </span>
              <span
                className={`mt-1.5 px-0.5 text-center text-xs leading-tight ${
                  active ? "font-semibold text-ink-900" : "text-ink-500"
                }`}
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function SetupScreen() {
  const { setup, finalizeEnrollment, prepareSetupRecoveryCode, locale, setLocale, t } = useVault();
  const native = isNativeApp();
  // A phone's browser has neither extensions nor our autofill service.
  const hasAutofillStep = native || !isMobileBrowser();

  const [step, setStep] = useState<Step>("password");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [extension, setExtension] = useState<ExtensionState>(null);
  const [recoveryCode, setRecoveryCode] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (step === "autofill" && !native) return subscribeExtensionState(setExtension);
  }, [step, native]);

  const steps = [
    { id: "password" as const, label: t("setup.stepPassword") },
    ...(hasAutofillStep
      ? [{ id: "autofill" as const, label: t(native ? "setup.stepAutofill" : "setup.stepExtension") }]
      : []),
    { id: "recovery" as const, label: t("recovery.title") },
  ];

  async function run(task: () => Promise<void>) {
    setError(null);
    setBusy(true);
    try {
      await task();
    } catch (e: unknown) {
      setError(formatSetupError(e, t));
    } finally {
      setBusy(false);
    }
  }

  const openRecovery = async () => {
    setRecoveryCode(await prepareSetupRecoveryCode());
    setStep("recovery");
  };

  function submitPassword(e: React.FormEvent) {
    e.preventDefault();
    if (pw !== pw2) {
      setError(t("setup.errMismatch"));
      return;
    }
    void run(async () => {
      await setup(pw, DEFAULT_AUTO_LOCK_MINUTES);
      setPw("");
      setPw2("");
      if (hasAutofillStep) setStep("autofill");
      else await openRecovery();
    });
  }

  const title =
    step === "password"
      ? t("setup.pageTitle")
      : step === "autofill"
        ? t(native ? "setup.autofillTitle" : "setup.extTitle")
        : t("recovery.title");
  const subtitle =
    step === "password"
      ? t("setup.subtitle")
      : step === "autofill"
        ? t(native ? "setup.autofillBody" : "setup.extBody")
        : t("recovery.setupBody");

  const brandHomeHref = native ? undefined : "/";
  const header = (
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
  const errorLine = error ? <p role="alert" className="text-sm text-red-600">{error}</p> : null;

  const body = (
    <>
      <Stepper steps={steps} current={step} t={t} />
      <div className="setup-shell-intro mb-5 space-y-1">
        <h1 className="font-sans text-xl font-semibold text-ink-900 tracking-tight">{title}</h1>
        <p className="text-sm text-ink-500 leading-snug">{subtitle}</p>
      </div>

      {step === "password" ? (
        <form className="space-y-4" onSubmit={submitPassword}>
          <PasswordField
            label={t("setup.masterPw")}
            value={pw}
            onChange={setPw}
            autoComplete="new-password"
            autoFocus
            strength
          />
          <PasswordField
            label={t("setup.masterPwConfirm")}
            value={pw2}
            onChange={setPw2}
            autoComplete="new-password"
          />
          {errorLine}
          <button type="submit" className="btn-primary btn-l w-full" disabled={busy}>
            {busy ? t("setup.creating") : t("setup.next")}
          </button>
          <p className="text-xs text-ink-500 leading-snug">
            {getNativePlatform() === "android"
              ? t("setup.laterSecurityHintAndroid")
              : t("setup.laterSecurityHint")}
          </p>
        </form>
      ) : null}

      {step === "autofill" ? (
        <div className="space-y-4">
          {native ? <NativeAutofill entriesReady={false} /> : <ExtensionInstall state={extension} />}
          {errorLine}
          <button
            type="button"
            className="btn-primary btn-l w-full"
            disabled={busy}
            onClick={() => void run(openRecovery)}
          >
            {native || extension?.present ? t("setup.next") : t("setup.skip")}
          </button>
        </div>
      ) : null}

      {step === "recovery" && recoveryCode ? (
        <div className="space-y-4">
          <RecoveryCodeBox code={recoveryCode} primaryDownload onSaved={() => setError(null)} />
          <label className="flex items-start gap-2.5 text-sm text-ink-700 cursor-pointer">
            <input
              type="checkbox"
              className="mt-0.5"
              checked={saved}
              onChange={(e) => setSaved(e.target.checked)}
            />
            <span>{t("recovery.ack")}</span>
          </label>
          {errorLine}
          <button
            type="button"
            className="btn-primary btn-l w-full"
            disabled={busy || !saved}
            onClick={() => void run(finalizeEnrollment)}
          >
            {t("recovery.finish")}
          </button>
        </div>
      ) : null}
    </>
  );

  if (native) {
    return (
      <NativePinnedAppShell header={header} remeasureKey={step}>
        {body}
      </NativePinnedAppShell>
    );
  }
  return (
    <AppShell wide variant="landing">
      {header}
      {body}
    </AppShell>
  );
}
