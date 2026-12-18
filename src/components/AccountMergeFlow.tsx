import React, { useCallback, useEffect, useState } from "react";
import { AppShell } from "./AppShell";
import { useAuth } from "../lib/auth";
import { subscribeLocaleChanged } from "../lib/appLocale";
import { translate } from "../lib/i18n/bundles";
import {
  detectBrowserLocale,
  normalizeLocale,
  readStoredLocale,
  type Locale,
} from "../lib/i18n/locale";
import {
  ACCOUNT_MERGE_CHANGED,
  clearLinkConflict,
  clearPendingMerge,
  completeAccountMerge,
  inspectAccountMerge,
  readLinkConflict,
  readPendingMerge,
  startAccountMerge,
  type MergeInspect,
  type MergeProvider,
  type MergeSide,
  type PendingMerge,
} from "../lib/accountMerge";

type TFn = (key: string, vars?: Record<string, string | number>) => string;

const MERGE_DONE_KEY = "mpv.accountMergeDone";

function useMergeT(): TFn {
  const [locale, setLocale] = useState<Locale>(
    () => readStoredLocale() ?? normalizeLocale(detectBrowserLocale()),
  );
  useEffect(() => subscribeLocaleChanged(setLocale), []);
  return useCallback(
    (key: string, vars?: Record<string, string | number>) =>
      translate(locale, key, vars),
    [locale],
  );
}

function providerName(provider: MergeProvider): string {
  return provider === "apple" ? "Apple" : "Google";
}

export function useAccountMergeState(): {
  conflict: { provider: MergeProvider } | null;
  pending: PendingMerge | null;
} {
  const [, bump] = useState(0);
  useEffect(() => {
    const onChange = () => bump((n) => n + 1);
    window.addEventListener(ACCOUNT_MERGE_CHANGED, onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener(ACCOUNT_MERGE_CHANGED, onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);
  return { conflict: readLinkConflict(), pending: readPendingMerge() };
}

/** Shown over the app after "Connect Google" hit a login that owns another account. */
export function LinkConflictDialog({ provider }: { provider: MergeProvider }) {
  const t = useMergeT();
  const { signInWithGoogle, signInWithApple } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const name = providerName(provider);

  async function handleVerify() {
    setBusy(true);
    setError(null);
    try {
      await startAccountMerge(provider);
      if (provider === "apple") await signInWithApple();
      else await signInWithGoogle();
    } catch (e) {
      clearPendingMerge();
      setError((e as Error)?.message || t("merge.errGeneric"));
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-black/40">
      <div
        className="card w-full max-w-md shadow-lg"
        role="dialog"
        aria-modal="true"
        aria-labelledby="link-conflict-title"
      >
        <div className="px-5 py-5 space-y-3">
          <h2
            id="link-conflict-title"
            className="text-lg font-semibold tracking-tight text-ink-900"
          >
            {t("merge.conflictTitle", { provider: name })}
          </h2>
          <p className="text-sm text-ink-600 leading-relaxed">
            {t("merge.conflictBody", { provider: name })}
          </p>
          {error ? (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {error}
            </p>
          ) : null}
        </div>
        <div className="action-modal__footer px-5 py-3 border-t border-ink-100 flex justify-end gap-2">
          <button
            type="button"
            className="btn-ghost text-sm"
            disabled={busy}
            onClick={clearLinkConflict}
          >
            {t("common.cancel")}
          </button>
          <button
            type="button"
            className="btn-primary text-sm"
            disabled={busy}
            onClick={() => void handleVerify()}
          >
            {busy
              ? t("app.loading")
              : t("merge.conflictConfirm", { provider: name })}
          </button>
        </div>
      </div>
    </div>
  );
}

type Phase =
  | { kind: "checking" }
  | { kind: "choose"; info: MergeInspect }
  | { kind: "merging" }
  | { kind: "done"; email: string | null }
  | { kind: "error"; message: string };

function errorMessage(e: unknown, t: TFn): string {
  const code = (e as Error)?.message ?? "";
  if (code === "ticket_invalid") return t("merge.errExpired");
  if (code === "same_user") return t("merge.errSameUser");
  return t("merge.errGeneric");
}

function VaultChoice({
  selected,
  onSelect,
  label,
  email,
  pro,
  t,
}: {
  selected: boolean;
  onSelect: () => void;
  label: string;
  email: string | null;
  pro: boolean;
  t: TFn;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`w-full text-left rounded-lg border px-4 py-3 transition-colors ${
        selected
          ? "border-accent-600 bg-accent-50/60 ring-1 ring-accent-600"
          : "border-ink-200 bg-white hover:bg-ink-50"
      }`}
    >
      <span className="flex items-center gap-2">
        <span className="text-sm font-semibold text-ink-900">{label}</span>
        {pro ? (
          <span className="inline-flex rounded-md border border-ink-200 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink-700">
            {t("merge.proBadge")}
          </span>
        ) : null}
      </span>
      <span className="mt-0.5 block text-xs text-ink-500 break-all">
        {email ?? t("account.noEmail")}
      </span>
    </button>
  );
}

/** Signed in with the other login: merge both accounts, asking which vault to keep if both have one. */
export function AccountMergeScreen({ pending }: { pending: PendingMerge }) {
  const t = useMergeT();
  const { signOut } = useAuth();
  const [phase, setPhase] = useState<Phase>({ kind: "checking" });
  const [keep, setKeep] = useState<MergeSide | null>(null);
  const name = providerName(pending.provider);

  const runMerge = useCallback(
    async (info: MergeInspect, side?: MergeSide) => {
      setPhase({ kind: "merging" });
      try {
        const kept = await completeAccountMerge(pending.ticket, side);
        const email =
          kept === "source"
            ? info.targetEmail ?? info.sourceEmail
            : info.targetEmail;
        localStorage.setItem(
          MERGE_DONE_KEY,
          JSON.stringify({ email, at: Date.now() }),
        );
        clearPendingMerge();
      } catch (e) {
        setPhase({ kind: "error", message: errorMessage(e, t) });
      }
    },
    [pending.ticket, t],
  );

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const info = await inspectAccountMerge(pending.ticket);
        if (cancelled) return;
        if (info.needsChoice) {
          setPhase({ kind: "choose", info });
          return;
        }
        await runMerge(info);
      } catch (e) {
        if (!cancelled) setPhase({ kind: "error", message: errorMessage(e, t) });
      }
    })();
    return () => {
      cancelled = true;
    };
    // Inspect once per ticket.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending.ticket]);

  async function cancelAndSignOut() {
    clearPendingMerge();
    await signOut();
  }

  return (
    <AppShell>
      <div className="space-y-5">
        {phase.kind === "checking" || phase.kind === "merging" ? (
          <p className="text-sm text-ink-600" role="status">
            {phase.kind === "checking"
              ? t("merge.checking")
              : t("merge.merging")}
          </p>
        ) : null}

        {phase.kind === "choose" ? (
          <>
            <div className="space-y-2">
              <h1 className="text-xl font-semibold tracking-tight text-ink-900">
                {t("merge.chooseTitle")}
              </h1>
              <p className="text-sm text-ink-600 leading-relaxed">
                {t("merge.chooseBody")}
              </p>
            </div>
            <div className="space-y-2" role="radiogroup">
              <VaultChoice
                selected={keep === "source"}
                onSelect={() => setKeep("source")}
                label={t("merge.optionSource")}
                email={phase.info.sourceEmail}
                pro={phase.info.sourcePro}
                t={t}
              />
              <VaultChoice
                selected={keep === "target"}
                onSelect={() => setKeep("target")}
                label={t("merge.optionTarget", { provider: name })}
                email={phase.info.targetEmail}
                pro={phase.info.targetPro}
                t={t}
              />
            </div>
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-3 py-2 leading-snug">
              {t("merge.chooseWarning")}
            </p>
            <div className="space-y-2">
              <button
                type="button"
                className="btn-danger btn-l w-full"
                disabled={!keep}
                onClick={() => keep && void runMerge(phase.info, keep)}
              >
                {keep ? t("merge.keepConfirm") : t("merge.pickFirst")}
              </button>
              <button
                type="button"
                className="btn-ghost btn-l w-full"
                onClick={() => void cancelAndSignOut()}
              >
                {t("merge.cancel")}
              </button>
            </div>
          </>
        ) : null}

        {phase.kind === "error" ? (
          <>
            <div className="space-y-2">
              <h1 className="text-xl font-semibold tracking-tight text-ink-900">
                {t("merge.errTitle")}
              </h1>
              <p className="text-sm text-ink-600 leading-relaxed">
                {phase.message}
              </p>
            </div>
            <button
              type="button"
              className="btn-primary btn-l w-full"
              onClick={() => void cancelAndSignOut()}
            >
              {t("merge.signOutRetry")}
            </button>
          </>
        ) : null}
      </div>
    </AppShell>
  );
}

/** One-time notice after a merge, shown once the kept vault is open. */
function readMergeDone(): { email: string | null } | null {
  try {
    const raw = localStorage.getItem(MERGE_DONE_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as { email: string | null; at: number };
    return Date.now() - v.at < 10 * 60 * 1000 ? v : null;
  } catch {
    return null;
  }
}

export function AccountMergeDoneNotice() {
  const t = useMergeT();
  useAccountMergeState();
  const done = readMergeDone();
  if (!done) return null;
  function dismiss() {
    localStorage.removeItem(MERGE_DONE_KEY);
    window.dispatchEvent(new Event(ACCOUNT_MERGE_CHANGED));
  }
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-black/40">
      <div
        className="card w-full max-w-md shadow-lg"
        role="dialog"
        aria-modal="true"
        aria-labelledby="merge-done-title"
      >
        <div className="px-5 py-5 space-y-2">
          <h2
            id="merge-done-title"
            className="text-lg font-semibold tracking-tight text-ink-900"
          >
            {t("merge.doneTitle")}
          </h2>
          <p className="text-sm text-ink-600 leading-relaxed">
            {t("merge.doneBody")}
          </p>
          {done.email ? (
            <p className="text-sm text-ink-600 leading-relaxed">
              {t("merge.doneEmail", { email: done.email })}
            </p>
          ) : null}
        </div>
        <div className="px-5 py-3 border-t border-ink-100 flex justify-end">
          <button type="button" className="btn-primary text-sm" onClick={dismiss}>
            {t("merge.continue")}
          </button>
        </div>
      </div>
    </div>
  );
}
