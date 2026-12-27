import React, { useCallback, useMemo, useState } from "react";
import { useCheckoutReturn } from "../hooks/useCheckoutReturn";
import {
  clearCheckoutPending,
  clearCheckoutPopupMode,
  type CheckoutReturn,
} from "../lib/checkoutReturn";
import { useVault } from "../lib/vault";
import { LockOpen, Eye, EyeOff } from "./Icons";
import { PasswordField } from "./NewPasswordField";
import { ScreenHeader } from "./ScreenHeader";
import { AppShell } from "./AppShell";
import { NativePinnedAppShell } from "./NativePinnedAppShell";
import { isAppError } from "../lib/errors";
import { passkeyRegisteredForCurrentSite } from "../lib/passkey";
import { isNativeApp } from "../lib/platform";
import { vaultHasPasskeyWrap } from "../lib/storage";
import { clearPasswordUnlock, markPasswordUnlock } from "../lib/devicePasskeyOffer";

function passkeyUnlockLabel(t: (key: string) => string): string {
  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  if (/iPhone|iPad/.test(ua)) return t("lock.unlockFaceId");
  if (/Macintosh|Mac OS X/.test(ua) && !/iPhone|iPad/.test(ua)) {
    return t("lock.unlockTouchId");
  }
  if (/Android/.test(ua)) return t("lock.unlockBiometric");
  if (/Win/.test(ua)) return t("lock.unlockWindowsHello");
  return t("lock.unlockPasskey");
}

export function LockScreen() {
  const {
    unlock,
    unlockWithPasskey,
    isPasskeySupported,
    meta,
    finalizePaidCheckout,
    licensed,
    t,
    recoveryCodesRemaining,
    resetVault,
    recoveryCodeAvailable,
    recoverWithCode,
  } = useVault();

  const onCheckoutReturn = useCallback(
    ({ result, sessionId }: { result: CheckoutReturn; sessionId: string | null }) => {
      if (result === "cancel") {
        clearCheckoutPending();
        clearCheckoutPopupMode();
        return;
      }
      void finalizePaidCheckout(sessionId);
    },
    [finalizePaidCheckout],
  );

  const { checkoutFlash, dismissCheckoutFlash } =
    useCheckoutReturn(onCheckoutReturn);
  const brandHomeHref = isNativeApp() ? undefined : "/";
  const [pw, setPw] = useState("");
  const [showMasterPw, setShowMasterPw] = useState(false);
  const [totpCode, setTotpCode] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");
  const [factor, setFactor] = useState<"totp" | "recovery">("totp");
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetConfirm, setResetConfirm] = useState("");
  const [recovering, setRecovering] = useState(false);
  const [recoveryKey, setRecoveryKey] = useState("");
  const [newPw, setNewPw] = useState("");
  const [newPw2, setNewPw2] = useState("");
  const resetWord = t("lock.resetConfirmWord");

  const needSecondFactor = meta?.requireSecondFactorAtUnlock === true;
  const hasPasskeyMeta =
    meta?.authVersion === 2 &&
    vaultHasPasskeyWrap(meta) &&
    (meta.passkeys ?? []).some((p) => p.prfVerified !== false);
  const passkeyWrongSite =
    isPasskeySupported && hasPasskeyMeta && meta
      ? !passkeyRegisteredForCurrentSite(meta)
      : false;
  const canPasskey =
    isPasskeySupported && hasPasskeyMeta && !passkeyWrongSite;
  const passwordPrimary = !canPasskey;
  const showPwForm = passwordPrimary || showPasswordForm;
  const canUseRecovery = needSecondFactor && recoveryCodesRemaining > 0;
  const passkeyLabel = useMemo(() => passkeyUnlockLabel(t), [t]);
  const lockSubtitle = recovering
    ? undefined
    : canPasskey
    ? t("lock.subtitleSimplePasskey")
    : needSecondFactor
      ? t("lock.subtitleSimpleTotp")
      : t("lock.subtitlePassword");

  async function handlePasskey() {
    setError(null);
    setBusy(true);
    try {
      await unlockWithPasskey();
      clearPasswordUnlock();
    } catch (err: unknown) {
      if (
        isAppError(err) &&
        (err.code === "errors.passkeyCancelled" ||
          err.code === "errors.passkeyTimeout")
      ) {
        return;
      }
      setError(
        isAppError(err)
          ? t(err.code)
          : (err as Error)?.message ?? t("lock.errFailed"),
      );
    } finally {
      setBusy(false);
    }
  }

  async function handlePasswordUnlock(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (needSecondFactor) {
        if (factor === "recovery") {
          await unlock(pw, recoveryCode, "recovery");
        } else {
          await unlock(pw, totpCode, "totp");
        }
      } else {
        await unlock(pw);
      }
      markPasswordUnlock();
    } catch (err: unknown) {
      setError(
        isAppError(err)
          ? t(err.code)
          : (err as Error)?.message ?? t("lock.errFailed"),
      );
    } finally {
      setBusy(false);
    }
  }

  function closeRecovery() {
    setRecovering(false);
    setRecoveryKey("");
    setNewPw("");
    setNewPw2("");
    setError(null);
  }

  async function handleRecover(e: React.FormEvent) {
    e.preventDefault();
    if (newPw !== newPw2) {
      setError(t("setup.errMismatch"));
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await recoverWithCode(recoveryKey, newPw);
      markPasswordUnlock();
    } catch (err: unknown) {
      setError(isAppError(err) ? t(err.code) : t("lock.errFailed"));
    } finally {
      setBusy(false);
    }
  }

  const recoverForm = (
    <form onSubmit={(e) => void handleRecover(e)} className="space-y-4">
      <p className="text-sm text-ink-600 leading-snug">{t("lock.recoverBody")}</p>
      <div>
        <label className="label" htmlFor="lock-recovery-key">{t("recovery.title")}</label>
        <input
          id="lock-recovery-key"
          className="input font-mono"
          value={recoveryKey}
          onChange={(e) => setRecoveryKey(e.target.value.toUpperCase())}
          placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX"
          maxLength={60}
          autoFocus
          autoCapitalize="characters"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
        />
      </div>
      <PasswordField
        label={t("master.newPw")}
        value={newPw}
        onChange={setNewPw}
        autoComplete="new-password"
        strength
      />
      <PasswordField
        label={t("setup.masterPwConfirm")}
        value={newPw2}
        onChange={setNewPw2}
        autoComplete="new-password"
      />
      {error ? <p role="alert" className="text-sm text-red-600">{error}</p> : null}
      <button
        type="submit"
        className="btn-primary btn-l w-full"
        disabled={busy || !recoveryKey.trim() || !newPw || !newPw2}
      >
        {t("lock.recoverSubmit")}
      </button>
      <button type="button" className="btn-secondary w-full" disabled={busy} onClick={closeRecovery}>
        {t("common.cancel")}
      </button>
    </form>
  );

  const lockHeader = (
    <ScreenHeader
      brandName={t("app.brandName")}
      pageTitle={t("lock.title")}
      subtitle={isNativeApp() ? undefined : lockSubtitle}
      hideTitle={isNativeApp()}
      showLanguageMenu={false}
      brandHomeHref={brandHomeHref}
      brandHomeAriaLabel={brandHomeHref ? t("auth.brandHomeAria") : undefined}
      className={isNativeApp() ? "mb-0" : undefined}
    />
  );

  const lockBody = (
    <>
      {isNativeApp() ? (
        <div className="setup-shell-intro mb-5 space-y-1">
          <h1 className="font-sans text-xl font-semibold text-ink-900 tracking-tight">
            {t("lock.title")}
          </h1>
          {lockSubtitle ? <p className="web-auth-subtitle">{lockSubtitle}</p> : null}
        </div>
      ) : null}

      {checkoutFlash ? (
        <div
          role="status"
          className={`rounded-md border px-3 py-2.5 text-sm leading-snug ${
            checkoutFlash === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-ink-200 bg-ink-50 text-ink-700"
          }`}
        >
          <p>
            {checkoutFlash === "success"
              ? t("pricing.checkoutSuccess")
              : t("pricing.checkoutCancel")}
          </p>
          {checkoutFlash === "success" && licensed ? (
            <p className="mt-1 font-medium text-emerald-900">
              {t("pricing.youAreLicensed")} {t("lock.checkoutUnlockHint")}
            </p>
          ) : null}
          <button
            type="button"
            className="mt-2 text-xs font-medium text-ink-600 hover:text-ink-900 underline"
            onClick={dismissCheckoutFlash}
          >
            {t("common.close")}
          </button>
        </div>
      ) : null}

      {passkeyWrongSite ? (
        <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-md p-3 leading-snug">
          {t("lock.passkeyWrongSite", {
            site: meta?.passkeyRpId ?? "another site",
          })}
        </p>
      ) : null}

      {recovering ? recoverForm : null}

      {canPasskey && !recovering ? (
        <>
          <button
            type="button"
            className="btn-primary btn-l w-full inline-flex items-center justify-center gap-2"
            onClick={() => void handlePasskey()}
            disabled={busy}
          >
            <LockOpen className="w-4 h-4 shrink-0" aria-hidden />
            {passkeyLabel}
          </button>
          <p className="pt-1 text-center">
            <button
              type="button"
              className="text-sm font-medium text-ink-600 hover:text-ink-800 focus:outline-none"
              onClick={() => {
                setError(null);
                setFactor("totp");
                setShowPasswordForm((v) => !v);
              }}
            >
              {showPasswordForm
                ? t("lock.hidePassword")
                : t("lock.usePassword")}
            </button>
          </p>
        </>
      ) : null}

      {showPwForm && !recovering ? (
        <div className={`space-y-4 ${canPasskey ? "pt-2" : ""}`}>
          {canPasskey ? (
            <div
              className="-mx-5 sm:-mx-8 border-t border-ink-200"
              role="separator"
              aria-hidden
            />
          ) : null}
          <form onSubmit={handlePasswordUnlock} className="space-y-4">
            <div>
              <label className="label">{t("lock.masterPw")}</label>
              <div className="relative">
                <input
                  type={showMasterPw ? "text" : "password"}
                  className={`input pr-12 ${showMasterPw ? "font-mono [font-feature-settings:'zero']" : ""}`}
                  value={pw}
                  onChange={(e) => setPw(e.target.value)}
                  autoFocus={passwordPrimary || showPasswordForm}
                  spellCheck={false}
                  autoCapitalize="none"
                  autoCorrect="off"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="absolute right-1 top-1/2 -translate-y-1/2 p-2 rounded-md text-ink-400 hover:text-accent-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/30"
                  onClick={() => setShowMasterPw((v) => !v)}
                  title={showMasterPw ? t("vault.hide") : t("vault.show")}
                  aria-label={showMasterPw ? t("vault.hide") : t("vault.show")}
                >
                  {showMasterPw ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </div>

            {needSecondFactor ? (
              <>
                {canUseRecovery ? (
                  <div
                    className="grid grid-cols-2 border-b border-ink-200"
                    role="tablist"
                    aria-label={t("lock.backupFactorAria")}
                  >
                    {(["totp", "recovery"] as const).map((tab) => {
                      const selected = factor === tab;
                      return (
                        <button
                          key={tab}
                          type="button"
                          role="tab"
                          aria-selected={selected}
                          className={`border-b-2 px-2 py-2.5 text-sm font-medium transition-colors ${
                            selected
                              ? "border-accent-600 text-accent-700"
                              : "border-transparent text-ink-500 hover:text-ink-800"
                          }`}
                          onClick={() => {
                            setError(null);
                            setFactor(tab);
                          }}
                        >
                          {tab === "totp"
                            ? t("lock.backupTotpTab")
                            : t("lock.backupRecoveryTab")}
                        </button>
                      );
                    })}
                  </div>
                ) : null}

                {factor === "recovery" && canUseRecovery ? (
                  <div>
                    <label className="label">{t("lock.recoveryCode")}</label>
                    <input
                      className="input font-mono tracking-widest text-center text-lg"
                      inputMode="text"
                      maxLength={24}
                      value={recoveryCode}
                      onChange={(e) =>
                        setRecoveryCode(e.target.value.toUpperCase())
                      }
                      placeholder="XXXX-XXXX"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="label">{t("lock.totp")}</label>
                    <input
                      className="input font-mono tracking-widest text-center text-lg"
                      inputMode="numeric"
                      maxLength={6}
                      value={totpCode}
                      onChange={(e) =>
                        setTotpCode(
                          e.target.value.replace(/\D/g, "").slice(0, 6),
                        )
                      }
                      placeholder="000000"
                    />
                  </div>
                )}
              </>
            ) : null}

            {error ? (
              <div className="text-sm text-red-600">{error}</div>
            ) : null}

            <button
              type="submit"
              className="btn-primary btn-l w-full inline-flex items-center justify-center gap-2"
              disabled={
                busy ||
                !pw ||
                (needSecondFactor &&
                  factor === "totp" &&
                  totpCode.length !== 6) ||
                (needSecondFactor &&
                  factor === "recovery" &&
                  recoveryCode.length < 8)
              }
            >
              <LockOpen className="w-4 h-4 shrink-0" aria-hidden />
              {t("lock.unlock")}
            </button>
          </form>

          {recoveryCodeAvailable && !resetOpen ? (
            <p className="text-center">
              <button
                type="button"
                className="text-sm font-medium text-accent-700 hover:text-accent-800"
                onClick={() => {
                  setError(null);
                  setPw("");
                  setRecovering(true);
                }}
              >
                {t("lock.forgotUseRecovery")}
              </button>
            </p>
          ) : null}
          {!resetOpen ? (
            <p className="pt-2 text-center">
              <button
                type="button"
                className="text-xs text-ink-500 hover:text-red-600"
                onClick={() => {
                  setResetConfirm("");
                  setResetOpen(true);
                }}
              >
                {t("lock.forget")}
              </button>
            </p>
          ) : (
            <div className="space-y-3 rounded-lg border border-red-200 bg-red-50 p-3">
              <p className="text-sm text-red-700 leading-snug">
                {t("lock.resetWarn")}
              </p>
              <input
                className="input w-full font-mono tracking-widest"
                aria-label={t("lock.resetConfirmLabel")}
                placeholder={resetWord}
                value={resetConfirm}
                onChange={(e) => setResetConfirm(e.target.value)}
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
              />
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  className="btn-danger w-full"
                  disabled={resetConfirm.trim() !== resetWord}
                  onClick={() => void resetVault()}
                >
                  {t("lock.deleteAll")}
                </button>
                <button
                  type="button"
                  className="btn-secondary w-full"
                  onClick={() => setResetOpen(false)}
                >
                  {t("common.cancel")}
                </button>
              </div>
            </div>
          )}
        </div>
      ) : null}

      {error && canPasskey && !showPwForm && !recovering ? (
        <p className="text-sm text-red-600 leading-snug">{error}</p>
      ) : null}
    </>
  );

  if (isNativeApp()) {
    return (
      <NativePinnedAppShell
        header={lockHeader}
        remeasureKey={`${recovering}-${showPwForm}-${factor}-${needSecondFactor}`}
      >
        <div className="space-y-4">{lockBody}</div>
      </NativePinnedAppShell>
    );
  }

  return (
    <AppShell variant="landing">
      <div className="space-y-4">
        {lockHeader}
        {lockBody}
      </div>
    </AppShell>
  );
}
