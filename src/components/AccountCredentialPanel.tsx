import React, { useEffect, useMemo, useState } from "react";
import type { User, UserIdentity } from "@supabase/supabase-js";
import {
  EnvelopeIcon,
  PencilSquareIcon,
} from "@heroicons/react/24/outline";
import { ModalCloseButton } from "./ModalCloseButton";
import { AUTH_LAST_METHOD_CHANGED } from "../lib/authLastUsed";
import {
  getUserSignInMethod,
  userSupportsEmailPassword,
  useAuth,
} from "../lib/auth";
import { isAppError } from "../lib/errors";
import { getNativePlatform } from "../lib/platform";
import { Eye, EyeOff, AppleIcon, GoogleIcon } from "./Icons";

type TFn = (key: string, vars?: Record<string, string | number>) => string;

function ModalShell({
  title,
  onClose,
  closeAriaLabel,
  children,
  footer,
}: {
  title: string;
  onClose: () => void;
  closeAriaLabel: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/40">
      <div
        className="card w-full max-w-md max-h-[min(85dvh,85vh)] overflow-hidden flex flex-col shadow-lg"
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-modal-title"
      >
        <div className="action-modal__header px-5 py-4 border-b border-ink-200 flex items-start justify-between gap-2">
          <h2
            id="account-modal-title"
            className="font-sans text-lg font-semibold text-ink-900 tracking-tight"
          >
            {title}
          </h2>
          <ModalCloseButton onClick={onClose} ariaLabel={closeAriaLabel} />
        </div>
        <div className="px-5 py-4 min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {children}
        </div>
        {footer ? (
          <div className="action-modal__footer px-5 py-3 border-t border-ink-100 flex justify-end gap-2">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function isApplePrivateRelay(email: string): boolean {
  return /@privaterelay\.appleid\.com$/i.test(email.trim());
}

function PasswordInput({
  id,
  label,
  value,
  onChange,
  show,
  onToggleShow,
  showAria,
  hideAria,
  autoComplete,
  required,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  show: boolean;
  onToggleShow: () => void;
  showAria: string;
  hideAria: string;
  autoComplete?: string;
  required?: boolean;
  hint?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={show ? "text" : "password"}
          className={`input w-full pr-12 ${show ? "font-mono [font-feature-settings:'zero']" : ""}`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          required={required}
          spellCheck={false}
          autoCapitalize="none"
          autoCorrect="off"
        />
        <button
          type="button"
          className="absolute right-1 top-1/2 -translate-y-1/2 p-2 rounded-md text-ink-400 hover:text-accent-600"
          onClick={onToggleShow}
          aria-label={show ? hideAria : showAria}
        >
          {show ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
        </button>
      </div>
      {hint ? (
        <p className="mt-1 text-xs text-ink-500 leading-snug">{hint}</p>
      ) : null}
    </div>
  );
}

function providerLabel(provider: string, t: TFn): string {
  if (provider === "google") return t("account.signInMethod.google");
  if (provider === "apple") return t("account.signInMethod.apple");
  if (provider === "email") return t("account.signInMethod.email");
  return provider;
}

function IdentityIcon({ provider }: { provider: string }) {
  if (provider === "google") return <GoogleIcon className="h-5 w-5 shrink-0" />;
  if (provider === "apple")
    return <AppleIcon className="h-5 w-5 shrink-0 text-ink-900" />;
  return (
    <EnvelopeIcon className="h-5 w-5 shrink-0 text-ink-500" aria-hidden />
  );
}

export function AccountCredentialPanel({
  user,
  t,
  onMessage,
}: {
  user: User;
  t: TFn;
  onMessage: (msg: string | null) => void;
}) {
  const {
    signInWithEmail,
    updatePassword,
    setPrimaryEmail,
    linkOAuthIdentity,
    unlinkIdentity,
    refreshUser,
  } = useAuth();
  const [, bumpAuthMethod] = useState(0);

  useEffect(() => {
    void refreshUser().catch(() => {});
  }, [refreshUser]);

  useEffect(() => {
    const onChange = () => bumpAuthMethod((n) => n + 1);
    window.addEventListener(AUTH_LAST_METHOD_CHANGED, onChange);
    return () => window.removeEventListener(AUTH_LAST_METHOD_CHANGED, onChange);
  }, []);

  const identities = useMemo(
    () => user.identities ?? [],
    [user.identities],
  );
  const hasGoogle = identities.some((i) => i.provider === "google");
  const hasApple = identities.some((i) => i.provider === "apple");
  const hasEmailIdentity = identities.some((i) => i.provider === "email");
  const canUnlink = identities.length > 1;
  const canUseEmailPassword = userSupportsEmailPassword(user);
  const canChangeExistingPassword = hasEmailIdentity || canUseEmailPassword;
  const canLinkApple = getNativePlatform() === "ios";
  const displayEmail = user.email ?? "";

  const [emailOpen, setEmailOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unlinkConfirmId, setUnlinkConfirmId] = useState<string | null>(null);

  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [changePwExpanded, setChangePwExpanded] = useState(false);

  const [emailDraft, setEmailDraft] = useState("");
  const [emailPassword, setEmailPassword] = useState("");
  const [showEmailPassword, setShowEmailPassword] = useState(false);
  const [pendingConfirmEmail, setPendingConfirmEmail] = useState<string | null>(
    null,
  );

  useEffect(() => {
    if (
      pendingConfirmEmail &&
      user.email?.trim().toLowerCase() === pendingConfirmEmail
    ) {
      setPendingConfirmEmail(null);
    }
  }, [pendingConfirmEmail, user.email]);

  function openEmailModal() {
    setError(null);
    setEmailDraft(isApplePrivateRelay(displayEmail) ? "" : displayEmail);
    setEmailPassword("");
    setShowEmailPassword(false);
    setCurrentPw("");
    setNewPw("");
    setShowCurrentPw(false);
    setShowNewPw(false);
    setChangePwExpanded(false);
    setEmailOpen(true);
  }

  function formatErr(err: unknown): string {
    if (isAppError(err)) return t(err.code);
    const msg = (err as Error)?.message ?? "";
    if (/other_account_has_data/i.test(msg)) {
      return t("account.emailHasVault");
    }
    if (/Cannot unlink the last/i.test(msg)) {
      return t("account.unlinkLastBlocked");
    }
    return msg || t("setup.errGeneric");
  }

  function closeEmailModal() {
    setEmailOpen(false);
    setEmailDraft("");
    setEmailPassword("");
    setShowEmailPassword(false);
    setCurrentPw("");
    setNewPw("");
    setShowCurrentPw(false);
    setShowNewPw(false);
    setChangePwExpanded(false);
    setError(null);
  }

  const emailTrimmed = emailDraft.trim();
  const isRelayDraft = isApplePrivateRelay(emailTrimmed);
  const emailChanged =
    emailTrimmed.toLowerCase() !== displayEmail.trim().toLowerCase();
  const needsEmailPassword =
    !canChangeExistingPassword && emailTrimmed.length > 0 && !isRelayDraft;
  const wantsPasswordChange =
    canChangeExistingPassword &&
    changePwExpanded &&
    (currentPw.length > 0 || newPw.length > 0);

  async function handleEmailSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!emailTrimmed || isRelayDraft) return;
    if (needsEmailPassword && emailPassword.length < 6) {
      setError(t("auth.errWeakPassword"));
      return;
    }
    if (wantsPasswordChange && newPw.length < 6) {
      setError(t("auth.errWeakPassword"));
      return;
    }
    setBusy(true);
    try {
      if (canChangeExistingPassword) {
        if (wantsPasswordChange && !emailChanged) {
          if (displayEmail) {
            await signInWithEmail(displayEmail, currentPw);
          }
          await updatePassword(newPw);
          closeEmailModal();
          onMessage(t("account.passwordUpdated"));
        } else if (emailChanged && wantsPasswordChange) {
          if (displayEmail) {
            await signInWithEmail(displayEmail, currentPw);
          }
          await setPrimaryEmail(emailTrimmed, newPw);
          closeEmailModal();
          setPendingConfirmEmail(emailTrimmed.toLowerCase());
          onMessage(t("account.passwordUpdated"));
        } else if (emailChanged) {
          await setPrimaryEmail(emailTrimmed);
          closeEmailModal();
          setPendingConfirmEmail(emailTrimmed.toLowerCase());
          onMessage(null);
        }
      } else if (!emailChanged) {
        await updatePassword(emailPassword);
        await refreshUser();
        closeEmailModal();
        onMessage(t("account.passwordUpdated"));
      } else {
        await setPrimaryEmail(
          emailTrimmed,
          needsEmailPassword ? emailPassword : undefined,
        );
        closeEmailModal();
        setPendingConfirmEmail(emailTrimmed.toLowerCase());
        onMessage(null);
      }
    } catch (err: unknown) {
      setError(formatErr(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleLink(provider: "google" | "apple") {
    setError(null);
    setBusy(true);
    onMessage(null);
    try {
      await linkOAuthIdentity(provider);
      onMessage(t("account.linkStarted", { provider: providerLabel(provider, t) }));
    } catch (err: unknown) {
      setError(formatErr(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleUnlink(identity: UserIdentity) {
    setError(null);
    setBusy(true);
    try {
      await unlinkIdentity(identity);
      setUnlinkConfirmId(null);
      onMessage(t("account.unlinked", { provider: providerLabel(identity.provider, t) }));
    } catch (err: unknown) {
      setError(formatErr(err));
    } finally {
      setBusy(false);
    }
  }

  const passwordChangeReady =
    !wantsPasswordChange ||
    ((!displayEmail || currentPw.trim().length > 0) && newPw.length >= 6);
  const emailFormReady =
    emailTrimmed.length > 0 &&
    !isRelayDraft &&
    (canChangeExistingPassword
      ? (emailChanged || wantsPasswordChange) && passwordChangeReady
      : emailPassword.length >= 6);
  const methodLabel = providerLabel(getUserSignInMethod(user), t);

  return (
    <>
      <div className="space-y-4">
        <div className="rounded-lg border border-ink-200 bg-white px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <p className="text-xs font-medium uppercase tracking-wide text-ink-500">
                {t("account.primaryEmail")}
              </p>
              <p className="text-sm font-semibold text-ink-900 break-all">
                {displayEmail || t("account.noEmail")}
              </p>
              <p className="text-xs text-ink-500 leading-snug">
                {t("account.primaryEmailHint")}
              </p>
            </div>
            <button
              type="button"
              className="ui-icon-btn ui-icon-btn--compact ui-icon-btn--header text-ink-600 shrink-0"
              onClick={openEmailModal}
              title={t("settings.updateEmailTooltip")}
              aria-label={t("settings.updateEmailTooltip")}
            >
              <PencilSquareIcon className="h-5 w-5" aria-hidden />
            </button>
          </div>
        </div>

        <div className="rounded-lg border border-ink-200 bg-white px-4 py-3.5 sm:px-5 sm:py-4 space-y-3">
          <div>
            <p className="text-sm font-semibold text-ink-900">
              {t("account.linkedMethods")}
            </p>
            <p className="mt-0.5 text-xs text-ink-500 leading-snug">
              {canLinkApple
                ? t("account.linkedMethodsHint")
                : t("account.linkedMethodsHintNoApple")}
            </p>
          </div>

          {error ? (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {error}
            </p>
          ) : null}

          <ul className="space-y-2 list-none p-0 m-0" aria-label={t("account.linkedMethods")}>
            {identities.map((identity) => {
              const confirming = unlinkConfirmId === identity.id;
              return (
                <li
                  key={identity.id}
                  className="flex flex-wrap items-center gap-3 rounded-lg border border-ink-200 bg-ink-50/40 px-3 py-2.5"
                >
                  <IdentityIcon provider={identity.provider} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-ink-900">
                      {providerLabel(identity.provider, t)}
                    </p>
                    {identity.identity_data?.email ? (
                      <p className="text-xs text-ink-500 truncate">
                        {String(identity.identity_data.email)}
                      </p>
                    ) : null}
                  </div>
                  {confirming ? (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        className="btn-danger text-xs px-2 min-h-0 py-1"
                        disabled={busy}
                        onClick={() => void handleUnlink(identity)}
                      >
                        {t("account.unlinkConfirm")}
                      </button>
                      <button
                        type="button"
                        className="btn-secondary text-xs px-2 min-h-0 py-1"
                        disabled={busy}
                        onClick={() => setUnlinkConfirmId(null)}
                      >
                        {t("common.cancel")}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="text-xs font-medium text-red-600 hover:text-red-700 disabled:opacity-40 px-1 shrink-0"
                      disabled={busy || !canUnlink}
                      title={
                        canUnlink
                          ? t("account.unlink")
                          : t("account.unlinkLastBlocked")
                      }
                      onClick={() => setUnlinkConfirmId(identity.id)}
                    >
                      {t("account.unlink")}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="flex flex-col gap-2 pt-1">
            {!hasGoogle ? (
              <button
                type="button"
                className="btn-secondary text-sm inline-flex w-full items-center justify-center gap-2"
                disabled={busy}
                onClick={() => void handleLink("google")}
              >
                <GoogleIcon className="h-4 w-4" />
                {t("account.linkGoogle")}
              </button>
            ) : null}
            {!hasApple && canLinkApple ? (
              <button
                type="button"
                className="btn-secondary text-sm inline-flex w-full items-center justify-center gap-2"
                disabled={busy}
                onClick={() => void handleLink("apple")}
              >
                <AppleIcon className="h-4 w-4" />
                {t("account.linkApple")}
              </button>
            ) : null}
            {!hasEmailIdentity ? (
              <button
                type="button"
                className="btn-secondary text-sm inline-flex w-full items-center justify-center gap-2"
                disabled={busy}
                onClick={openEmailModal}
              >
                <EnvelopeIcon className="h-4 w-4" />
                {t("account.linkEmail")}
              </button>
            ) : null}
          </div>

          <p className="text-xs text-ink-400">
            {t("account.lastUsedMethod", { method: methodLabel })}
          </p>
        </div>
      </div>

      {emailOpen ? (
        <ModalShell
          title={
            canChangeExistingPassword
              ? t("account.emailAndPasswordTitle")
              : t("settings.updateEmailTitle")
          }
          onClose={closeEmailModal}
          closeAriaLabel={t("common.close")}
          footer={
            <>
              <button
                type="button"
                className="btn-ghost text-sm"
                onClick={closeEmailModal}
                disabled={busy}
              >
                {t("common.cancel")}
              </button>
              <button
                type="submit"
                form="account-update-email"
                className="btn-primary text-sm"
                disabled={busy || !emailFormReady}
              >
                {busy ? t("app.loading") : t("settings.updateEmailConfirm")}
              </button>
            </>
          }
        >
          <form id="account-update-email" onSubmit={handleEmailSave} className="space-y-3">
            {error ? (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                {error}
              </p>
            ) : null}
            <div>
              <label className="label" htmlFor="account-new-email">
                {t("settings.updateEmailLabel")}
              </label>
              <input
                id="account-new-email"
                type="email"
                className="input w-full"
                value={emailDraft}
                onChange={(e) => setEmailDraft(e.target.value)}
                placeholder={t("settings.updateEmailPlaceholder")}
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect="off"
                required
              />
            </div>
            {needsEmailPassword ? (
              <PasswordInput
                id="account-email-pw"
                label={t("account.emailPasswordRequired")}
                value={emailPassword}
                onChange={setEmailPassword}
                show={showEmailPassword}
                onToggleShow={() => setShowEmailPassword((v) => !v)}
                showAria={t("vault.show")}
                hideAria={t("vault.hide")}
                autoComplete="new-password"
                required
                hint={t("account.emailPasswordRequiredHint")}
              />
            ) : null}
            {emailChanged ? (
              <p className="text-xs text-ink-500 leading-snug">
                {t("account.primaryEmailModalHint")}
              </p>
            ) : null}
            {canChangeExistingPassword ? (
              !changePwExpanded ? (
                <div className="pt-1">
                  <button
                    type="button"
                    className="text-sm font-medium text-accent-600 hover:text-accent-700"
                    onClick={() => setChangePwExpanded(true)}
                  >
                    {t("account.changePasswordCta")}
                  </button>
                </div>
              ) : (
                <div className="border-t border-ink-100 pt-3 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-ink-900">
                      {t("account.passwordTitle")}
                    </p>
                    <button
                      type="button"
                      className="text-xs font-medium text-ink-500 hover:text-ink-800"
                      onClick={() => {
                        setChangePwExpanded(false);
                        setCurrentPw("");
                        setNewPw("");
                        setShowCurrentPw(false);
                        setShowNewPw(false);
                      }}
                    >
                      {t("common.cancel")}
                    </button>
                  </div>
                  {displayEmail ? (
                    <PasswordInput
                      id="account-current-pw"
                      label={t("settings.currentPassword")}
                      value={currentPw}
                      onChange={setCurrentPw}
                      show={showCurrentPw}
                      onToggleShow={() => setShowCurrentPw((v) => !v)}
                      showAria={t("vault.show")}
                      hideAria={t("vault.hide")}
                      autoComplete="current-password"
                      required={wantsPasswordChange}
                    />
                  ) : null}
                  <PasswordInput
                    id="account-new-pw"
                    label={t("account.newPassword")}
                    value={newPw}
                    onChange={setNewPw}
                    show={showNewPw}
                    onToggleShow={() => setShowNewPw((v) => !v)}
                    showAria={t("vault.show")}
                    hideAria={t("vault.hide")}
                    autoComplete="new-password"
                    required={wantsPasswordChange}
                  />
                </div>
              )
            ) : null}
          </form>
        </ModalShell>
      ) : null}

      {pendingConfirmEmail ? (
        <ModalShell
          title={t("account.emailConfirmSentTitle")}
          onClose={() => setPendingConfirmEmail(null)}
          closeAriaLabel={t("common.close")}
          footer={
            <button
              type="button"
              className="btn-primary text-sm w-full sm:w-auto"
              onClick={() => setPendingConfirmEmail(null)}
            >
              {t("account.emailConfirmSentOk")}
            </button>
          }
        >
          <div className="space-y-3">
            <p className="text-sm text-ink-700 leading-relaxed">
              {t("account.emailConfirmSentBody", {
                email: pendingConfirmEmail,
              })}
            </p>
            <p className="text-xs text-ink-500 leading-snug">
              {t("account.emailConfirmSentHint")}
            </p>
          </div>
        </ModalShell>
      ) : null}
    </>
  );
}
