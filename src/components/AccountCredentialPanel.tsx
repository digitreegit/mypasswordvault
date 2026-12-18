import React, { useEffect, useMemo, useState } from "react";
import type { User, UserIdentity } from "@supabase/supabase-js";
import {
  ChevronRightIcon,
  EnvelopeIcon,
  LinkSlashIcon,
  PencilSquareIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { ModalCloseButton } from "./ModalCloseButton";
import { AUTH_LAST_METHOD_CHANGED } from "../lib/authLastUsed";
import {
  getUserSignInMethod,
  resolvePrimaryIdentityId,
  userSupportsEmailPassword,
  useAuth,
  type PrimaryIdentityProvider,
} from "../lib/auth";
import { isApplePrivateRelayEmail } from "../lib/signInMethod";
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
        <div
          className={`px-5 pt-4 ${footer ? "pb-4" : "pb-5"} min-h-0 flex-1 overflow-y-auto overscroll-contain`}
        >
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

function identityEmail(identity: UserIdentity | null | undefined): string {
  const raw = identity?.identity_data?.email;
  return typeof raw === "string" ? raw.trim() : "";
}

function isPrimaryProviderValue(p: string): p is PrimaryIdentityProvider {
  return p === "google" || p === "apple" || p === "email";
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
    setPrimaryIdentity,
    cancelPendingEmailChange,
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

  const rawIdentities = useMemo(
    () => user.identities ?? [],
    [user.identities],
  );
  const primaryIdentityId = useMemo(
    () => resolvePrimaryIdentityId(user),
    [user],
  );
  const sortedIdentities = useMemo(() => {
    if (!primaryIdentityId) return rawIdentities;
    return [...rawIdentities].sort((a, b) => {
      const aPrimary = a.id === primaryIdentityId ? 0 : 1;
      const bPrimary = b.id === primaryIdentityId ? 0 : 1;
      return aPrimary - bPrimary;
    });
  }, [rawIdentities, primaryIdentityId]);

  const hasGoogle = rawIdentities.some((i) => i.provider === "google");
  const hasApple = rawIdentities.some((i) => i.provider === "apple");
  const hasEmailIdentity = rawIdentities.some((i) => i.provider === "email");
  const canUnlink = rawIdentities.length > 1;
  const canUseEmailPassword = userSupportsEmailPassword(user);
  const canChangeExistingPassword = hasEmailIdentity || canUseEmailPassword;
  const canLinkApple = getNativePlatform() === "ios";
  const authEmail = (user.email ?? "").trim();

  const pendingNewEmail = useMemo(() => {
    const raw = (user.new_email ?? "").trim();
    if (!raw) return null;
    if (raw.toLowerCase() === authEmail.toLowerCase()) return null;
    return raw;
  }, [user.new_email, authEmail]);

  const [selectedIdentityId, setSelectedIdentityId] = useState<string | null>(
    null,
  );
  const selectedIdentity = useMemo(
    () => rawIdentities.find((i) => i.id === selectedIdentityId) ?? null,
    [rawIdentities, selectedIdentityId],
  );

  const [emailEditOpen, setEmailEditOpen] = useState(false);
  const [addEmailOpen, setAddEmailOpen] = useState(false);
  const [pendingModalOpen, setPendingModalOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [detailNotice, setDetailNotice] = useState<string | null>(null);
  const [unlinkConfirming, setUnlinkConfirming] = useState(false);

  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);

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

  function resetFormState() {
    setError(null);
    setEmailDraft("");
    setEmailPassword("");
    setShowEmailPassword(false);
    setCurrentPw("");
    setNewPw("");
    setShowCurrentPw(false);
    setShowNewPw(false);
    setUnlinkConfirming(false);
  }

  function openIdentityDetail(identity: UserIdentity) {
    resetFormState();
    setDetailNotice(null);
    setEmailEditOpen(false);
    setSelectedIdentityId(identity.id);
  }

  function closeIdentityDetail() {
    setSelectedIdentityId(null);
    setEmailEditOpen(false);
    setDetailNotice(null);
    resetFormState();
  }

  function openEmailEditModal() {
    if (!selectedIdentity || selectedIdentity.provider !== "email") return;
    resetFormState();
    setDetailNotice(null);
    const addr = identityEmail(selectedIdentity) || authEmail;
    setEmailDraft(isApplePrivateRelayEmail(addr) ? "" : addr);
    setEmailEditOpen(true);
  }

  function closeEmailEditModal() {
    setEmailEditOpen(false);
    resetFormState();
    if (pendingNewEmail) {
      setSelectedIdentityId(null);
      setPendingModalOpen(true);
    }
  }

  function openEditFromPending() {
    const emailIdentity = rawIdentities.find((i) => i.provider === "email");
    if (!emailIdentity) return;
    resetFormState();
    setDetailNotice(null);
    setPendingModalOpen(false);
    setSelectedIdentityId(emailIdentity.id);
    setEmailDraft(pendingNewEmail ?? "");
    setEmailEditOpen(true);
  }

  function openAddEmailModal() {
    resetFormState();
    setAddEmailOpen(true);
  }

  function closeAddEmailModal() {
    setAddEmailOpen(false);
    resetFormState();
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

  const emailTrimmed = emailDraft.trim();
  const isRelayDraft = isApplePrivateRelayEmail(emailTrimmed);

  const selectedEmailAddress =
    selectedIdentity?.provider === "email"
      ? identityEmail(selectedIdentity) || authEmail
      : "";
  const editEmailChanged =
    emailTrimmed.toLowerCase() !== selectedEmailAddress.trim().toLowerCase();
  const wantsPasswordChange =
    selectedIdentity?.provider === "email" &&
    emailEditOpen &&
    (currentPw.length > 0 || newPw.length > 0);
  const passwordChangeReady =
    !wantsPasswordChange ||
    ((!selectedEmailAddress || currentPw.trim().length > 0) &&
      newPw.length >= 6);
  const editEmailFormReady =
    emailTrimmed.length > 0 &&
    !isRelayDraft &&
    (editEmailChanged || wantsPasswordChange) &&
    passwordChangeReady;

  const addEmailChanged =
    emailTrimmed.toLowerCase() !== authEmail.trim().toLowerCase();
  const addEmailFormReady =
    emailTrimmed.length > 0 && !isRelayDraft && emailPassword.length >= 6;

  async function handleAddEmailSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!emailTrimmed || isRelayDraft) return;
    if (emailPassword.length < 6) {
      setError(t("auth.errWeakPassword"));
      return;
    }
    setBusy(true);
    try {
      // Preserve the existing primary identity (e.g. a specific Google account)
      // if it has a real email so adding an email sign-in does not silently hijack Primary.
      const existingPrimaryIdentity = rawIdentities.find(
        (i) => i.id === primaryIdentityId,
      );
      const preservePrimaryIdentity =
        existingPrimaryIdentity &&
        isPrimaryProviderValue(existingPrimaryIdentity.provider) &&
        !isApplePrivateRelayEmail(identityEmail(existingPrimaryIdentity))
          ? {
              id: existingPrimaryIdentity.id,
              provider: existingPrimaryIdentity.provider,
            }
          : undefined;

      if (!addEmailChanged) {
        await updatePassword(emailPassword);
        if (
          preservePrimaryIdentity &&
          preservePrimaryIdentity.provider !== "email"
        ) {
          await setPrimaryIdentity(preservePrimaryIdentity).catch(() => {});
        } else {
          await refreshUser();
        }
        closeAddEmailModal();
        onMessage(t("account.passwordUpdated"));
      } else {
        await setPrimaryEmail(emailTrimmed, emailPassword, {
          preservePrimaryIdentity,
        });
        const refreshed = await refreshUser().catch(() => null);
        closeAddEmailModal();
        if (refreshed?.email?.trim().toLowerCase() === emailTrimmed.toLowerCase()) {
          onMessage(t("account.passwordUpdated"));
        } else {
          setPendingConfirmEmail(emailTrimmed.toLowerCase());
          onMessage(null);
        }
      }
    } catch (err: unknown) {
      setError(formatErr(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleEditEmailSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!emailTrimmed || isRelayDraft) return;
    if (wantsPasswordChange && newPw.length < 6) {
      setError(t("auth.errWeakPassword"));
      return;
    }
    setBusy(true);
    try {
      if (wantsPasswordChange && !editEmailChanged) {
        if (selectedEmailAddress) {
          await signInWithEmail(selectedEmailAddress, currentPw);
        }
        await updatePassword(newPw);
        closeEmailEditModal();
        setDetailNotice(t("account.passwordUpdated"));
        onMessage(t("account.passwordUpdated"));
      } else if (editEmailChanged && wantsPasswordChange) {
        if (selectedEmailAddress) {
          await signInWithEmail(selectedEmailAddress, currentPw);
        }
        await setPrimaryEmail(emailTrimmed, newPw);
        closeIdentityDetail();
        setPendingConfirmEmail(emailTrimmed.toLowerCase());
        onMessage(t("account.passwordUpdated"));
      } else if (editEmailChanged) {
        await setPrimaryEmail(emailTrimmed);
        closeIdentityDetail();
        setPendingConfirmEmail(emailTrimmed.toLowerCase());
        onMessage(null);
      }
    } catch (err: unknown) {
      setError(formatErr(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleSetPrimary(identity: UserIdentity) {
    if (!isPrimaryProviderValue(identity.provider)) return;
    setError(null);
    setBusy(true);
    try {
      await setPrimaryIdentity({
        id: identity.id,
        provider: identity.provider,
      });
      closeIdentityDetail();
      onMessage(t("account.primaryUpdated"));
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
      onMessage(
        t("account.linkStarted", { provider: providerLabel(provider, t) }),
      );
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
      closeIdentityDetail();
      onMessage(
        t("account.unlinked", { provider: providerLabel(identity.provider, t) }),
      );
    } catch (err: unknown) {
      setError(formatErr(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleCancelPendingEmail() {
    setError(null);
    setBusy(true);
    try {
      await cancelPendingEmailChange();
      setPendingModalOpen(false);
      setPendingConfirmEmail(null);
      onMessage(t("account.pendingEmailRemoved"));
    } catch (err: unknown) {
      setError(formatErr(err));
    } finally {
      setBusy(false);
    }
  }

  const methodLabel = providerLabel(getUserSignInMethod(user), t);
  const isSelectedPrimary =
    selectedIdentity !== null &&
    selectedIdentity.id === primaryIdentityId;

  return (
    <>
      <div className="space-y-4">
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

          {error && !selectedIdentity && !addEmailOpen && !pendingModalOpen ? (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {error}
            </p>
          ) : null}

          <ul
            className="space-y-2 list-none p-0 m-0"
            aria-label={t("account.linkedMethods")}
          >
            {sortedIdentities.map((identity) => {
              const isPrimary = identity.id === primaryIdentityId;
              const isEmailPending =
                identity.provider === "email" && Boolean(pendingNewEmail);
              const email = identityEmail(identity);
              if (isEmailPending && pendingNewEmail) {
                return (
                  <li key={identity.id}>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        setError(null);
                        setPendingModalOpen(true);
                      }}
                      className="flex w-full items-center gap-3 rounded-lg border border-dashed border-amber-300 bg-amber-50/70 px-3 py-2.5 text-left transition-colors hover:bg-amber-50 active:bg-amber-100/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/30 disabled:opacity-50"
                    >
                      <EnvelopeIcon
                        className="h-5 w-5 shrink-0 text-amber-600"
                        aria-hidden
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 min-w-0">
                          <p className="text-sm font-medium text-amber-900 truncate">
                            {providerLabel("email", t)}
                          </p>
                          {isPrimary ? (
                            <span className="inline-flex shrink-0 items-center rounded-full border border-accent-200 bg-accent-50 px-2 py-0.5 text-[11px] font-medium leading-none text-accent-700">
                              {t("account.primaryBadge")}
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-0.5 text-xs font-medium text-amber-900 truncate">
                          {pendingNewEmail}
                        </p>
                        <p className="mt-0.5 text-xs text-amber-700 leading-snug">
                          {t("account.emailPendingConfirm")}
                        </p>
                      </div>
                      <ChevronRightIcon
                        className="h-4 w-4 shrink-0 text-amber-500"
                        aria-hidden
                      />
                    </button>
                  </li>
                );
              }
              return (
                <li key={identity.id}>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => openIdentityDetail(identity)}
                    className="flex w-full items-center gap-3 rounded-lg border border-ink-200 bg-ink-50/40 px-3 py-2.5 text-left transition-colors hover:bg-ink-50 active:bg-ink-100/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/30 disabled:opacity-50"
                  >
                    <IdentityIcon provider={identity.provider} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <p className="text-sm font-medium text-ink-900 truncate">
                          {providerLabel(identity.provider, t)}
                        </p>
                        {isPrimary ? (
                          <span className="inline-flex shrink-0 items-center rounded-full border border-accent-200 bg-accent-50 px-2 py-0.5 text-[11px] font-medium leading-none text-accent-700">
                            {t("account.primaryBadge")}
                          </span>
                        ) : null}
                      </div>
                      {email ? (
                        <p className="mt-0.5 text-xs text-ink-500 truncate">
                          {email}
                        </p>
                      ) : null}
                    </div>
                    <ChevronRightIcon
                      className="h-4 w-4 shrink-0 text-ink-400"
                      aria-hidden
                    />
                  </button>
                </li>
              );
            })}
            {pendingNewEmail && !hasEmailIdentity ? (
              <li>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setError(null);
                    setPendingModalOpen(true);
                  }}
                  className="flex w-full items-center gap-3 rounded-lg border border-dashed border-amber-300 bg-amber-50/70 px-3 py-2.5 text-left transition-colors hover:bg-amber-50 active:bg-amber-100/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/30 disabled:opacity-50"
                >
                  <EnvelopeIcon
                    className="h-5 w-5 shrink-0 text-amber-600"
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-amber-900 truncate">
                      {providerLabel("email", t)}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-amber-900 truncate">
                      {pendingNewEmail}
                    </p>
                    <p className="mt-0.5 text-xs text-amber-700 leading-snug">
                      {t("account.emailPendingConfirm")}
                    </p>
                  </div>
                  <ChevronRightIcon
                    className="h-4 w-4 shrink-0 text-amber-500"
                    aria-hidden
                  />
                </button>
              </li>
            ) : null}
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
            {!canChangeExistingPassword ? (
              <button
                type="button"
                className="btn-secondary text-sm inline-flex w-full items-center justify-center gap-2"
                disabled={busy}
                onClick={openAddEmailModal}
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

      {selectedIdentity && !emailEditOpen ? (
        <ModalShell
          title={providerLabel(selectedIdentity.provider, t)}
          onClose={closeIdentityDetail}
          closeAriaLabel={t("common.close")}
        >
          <div className="space-y-4">
            {error ? (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                {error}
              </p>
            ) : null}

            {detailNotice ? (
              <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2">
                {detailNotice}
              </p>
            ) : null}

            <div className="flex items-center gap-3 rounded-lg border border-ink-200 bg-ink-50/50 px-3 py-2.5">
              <IdentityIcon provider={selectedIdentity.provider} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 min-w-0">
                  <p className="text-sm font-medium text-ink-900 truncate">
                    {providerLabel(selectedIdentity.provider, t)}
                  </p>
                  {isSelectedPrimary ? (
                    <span className="inline-flex shrink-0 items-center rounded-full border border-accent-200 bg-accent-50 px-2 py-0.5 text-[11px] font-medium leading-none text-accent-700">
                      {t("account.primaryBadge")}
                    </span>
                  ) : null}
                </div>
                {identityEmail(selectedIdentity) ? (
                  <p className="mt-0.5 text-xs text-ink-500 break-all">
                    {identityEmail(selectedIdentity)}
                  </p>
                ) : null}
              </div>
              {selectedIdentity.provider === "email" ? (
                <button
                  type="button"
                  className="ui-icon-btn ui-icon-btn--compact ui-icon-btn--bordered shrink-0"
                  disabled={busy}
                  onClick={openEmailEditModal}
                  aria-label={t("account.emailAndPasswordTitle")}
                  title={t("account.emailAndPasswordTitle")}
                >
                  <PencilSquareIcon className="w-4 h-4" aria-hidden />
                </button>
              ) : null}
            </div>

            {!isSelectedPrimary &&
            rawIdentities.length > 1 &&
            isPrimaryProviderValue(selectedIdentity.provider) ? (
              <button
                type="button"
                className="btn-primary w-full text-sm"
                disabled={busy}
                onClick={() => void handleSetPrimary(selectedIdentity)}
              >
                {busy ? t("app.loading") : t("account.setPrimary")}
              </button>
            ) : null}

            <div className="border-t border-ink-100 pt-4">
              {canUnlink ? (
                unlinkConfirming ? (
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      className="btn-secondary text-sm"
                      disabled={busy}
                      onClick={() => setUnlinkConfirming(false)}
                    >
                      {t("common.cancel")}
                    </button>
                    <button
                      type="button"
                      className="btn-danger text-sm"
                      disabled={busy}
                      onClick={() => void handleUnlink(selectedIdentity)}
                    >
                      {busy ? t("app.loading") : t("account.unlinkConfirm")}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn-secondary inline-flex w-full items-center justify-center gap-2 text-sm text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                    disabled={busy}
                    onClick={() => setUnlinkConfirming(true)}
                  >
                    <LinkSlashIcon className="h-4 w-4 shrink-0" aria-hidden />
                    {t("account.unlink")}
                  </button>
                )
              ) : (
                <p className="text-xs text-ink-500 leading-snug">
                  {t("account.unlinkLastBlocked")}
                </p>
              )}
            </div>
          </div>
        </ModalShell>
      ) : null}

      {selectedIdentity &&
      selectedIdentity.provider === "email" &&
      emailEditOpen ? (
        <ModalShell
          title={t("account.emailAndPasswordTitle")}
          onClose={closeEmailEditModal}
          closeAriaLabel={t("common.close")}
          footer={
            <>
              <button
                type="button"
                className="btn-ghost text-sm"
                onClick={closeEmailEditModal}
                disabled={busy}
              >
                {t("common.cancel")}
              </button>
              <button
                type="submit"
                form="account-edit-email"
                className="btn-primary text-sm"
                disabled={busy || !editEmailFormReady}
              >
                {busy ? t("app.loading") : t("settings.updateEmailConfirm")}
              </button>
            </>
          }
        >
          <form
            id="account-edit-email"
            onSubmit={handleEditEmailSave}
            className="space-y-4"
          >
            {error ? (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                {error}
              </p>
            ) : null}

            <div className="space-y-2">
              <p className="text-sm font-semibold text-ink-900">
                {t("settings.updateEmailTitle")}
              </p>
              <div>
                <label className="label" htmlFor="account-edit-email-input">
                  {t("settings.updateEmailLabel")}
                </label>
                <input
                  id="account-edit-email-input"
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
              {editEmailChanged ? (
                <p className="text-xs text-ink-500 leading-snug">
                  {t("account.primaryEmailModalHint")}
                </p>
              ) : null}
            </div>

            <div className="border-t border-ink-100 pt-4 space-y-3">
              <div>
                <p className="text-sm font-semibold text-ink-900">
                  {t("account.passwordTitle")}
                </p>
                <p className="mt-0.5 text-xs text-ink-500 leading-snug">
                  {t("account.changePasswordOptionalHint")}
                </p>
              </div>
              {selectedEmailAddress ? (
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
          </form>
        </ModalShell>
      ) : null}

      {addEmailOpen ? (
        <ModalShell
          title={t("account.addEmailTitle")}
          onClose={closeAddEmailModal}
          closeAriaLabel={t("common.close")}
          footer={
            <>
              <button
                type="button"
                className="btn-ghost text-sm"
                onClick={closeAddEmailModal}
                disabled={busy}
              >
                {t("common.cancel")}
              </button>
              <button
                type="submit"
                form="account-add-email"
                className="btn-primary text-sm"
                disabled={busy || !addEmailFormReady}
              >
                {busy ? t("app.loading") : t("settings.updateEmailConfirm")}
              </button>
            </>
          }
        >
          <form
            id="account-add-email"
            onSubmit={handleAddEmailSave}
            className="space-y-3"
          >
            {error ? (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                {error}
              </p>
            ) : null}
            <div>
              <label className="label" htmlFor="account-add-email-input">
                {t("auth.email")}
              </label>
              <input
                id="account-add-email-input"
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
            <PasswordInput
              id="account-add-email-pw"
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
            {emailTrimmed.length > 0 && addEmailChanged ? (
              <p className="text-xs text-ink-500 leading-snug">
                {t("account.primaryEmailModalHint")}
              </p>
            ) : null}
          </form>
        </ModalShell>
      ) : null}

      {pendingModalOpen && pendingNewEmail ? (
        <ModalShell
          title={t("account.pendingEmailTitle")}
          onClose={() => {
            setPendingModalOpen(false);
            setError(null);
          }}
          closeAriaLabel={t("common.close")}
        >
          <div className="space-y-4">
            {error ? (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                {error}
              </p>
            ) : null}

            <div className="flex items-center gap-3 rounded-lg border border-dashed border-amber-300 bg-amber-50/70 px-3 py-2.5">
              <EnvelopeIcon
                className="h-5 w-5 shrink-0 text-amber-600"
                aria-hidden
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-amber-900 break-all">
                  {pendingNewEmail}
                </p>
                <p className="mt-0.5 text-xs text-amber-700 leading-snug">
                  {t("account.emailPendingConfirm")}
                </p>
              </div>
              {hasEmailIdentity ? (
                <button
                  type="button"
                  className="ui-icon-btn ui-icon-btn--compact ui-icon-btn--bordered shrink-0"
                  disabled={busy}
                  onClick={openEditFromPending}
                  aria-label={t("account.emailAndPasswordTitle")}
                  title={t("account.emailAndPasswordTitle")}
                >
                  <PencilSquareIcon className="w-4 h-4" aria-hidden />
                </button>
              ) : null}
            </div>

            <p className="text-sm text-ink-600 leading-relaxed">
              {t("account.pendingEmailHint")}
            </p>

            <div className="border-t border-ink-100 pt-4">
              <button
                type="button"
                className="btn-secondary inline-flex w-full items-center justify-center gap-2 text-sm text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                disabled={busy}
                onClick={() => void handleCancelPendingEmail()}
              >
                <TrashIcon className="h-4 w-4 shrink-0" aria-hidden />
                {busy ? t("app.loading") : t("account.pendingEmailRemove")}
              </button>
            </div>
          </div>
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
