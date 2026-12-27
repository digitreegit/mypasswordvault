import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  decryptString,
  encryptString,
  toBase64,
  VERIFIER_PLAINTEXT,
} from "./crypto";
import {
  assertMasterPassword,
  createAuthV2Material,
  dataKeyFromPrfWrap,
  isAuthV2,
  rewrapWithMasterPassword,
  wrapDataKeyWithPrf,
} from "./authV2";
import { masterPasswordIssue } from "./masterPassword";
import {
  createRecoveryKey,
  dataKeyFromRecoveryCode,
  hasRecoveryKey,
  readRecoveryKeyCode,
  type RecoveryFields,
} from "./recoveryKey";
import {
  authenticateVaultPasskey,
  currentPasskeyRpId,
  isPasskeySupported,
  newPrfSalt,
  passkeyRegisteredForCurrentSite,
  derivePrfAfterRegistration,
  readPrfFirst,
  registerVaultPasskey,
  passkeysNeedWebAuthnLabelRefresh,
  resolvePasskeyUserIdentity,
  syncPasskeyWebAuthnNamesToEmail,
} from "./passkey";
import {
  buildEncryptedEntryRow,
  decryptCategories,
  decryptEntry,
  encryptMetaCategories,
  isEncryptedEntry,
  type EntrySecret,
} from "./entryCrypto";
import { stampVaultMetaForUser, resolveVaultOwner } from "./vaultOwner";
import { resolvePasskeyKind } from "./passkeyMethods";
import {
  generateRecoveryCodes,
  hashRecoveryCodes,
  matchRecoveryCode,
} from "./recoveryCodes";
import { TOTP_BACKUP_ACCOUNT } from "./totp";
import {
  deleteEntry,
  getMeta as getMetaRaw,
  listEntries,
  newId,
  putEntry,
  putMeta as putMetaRaw,
  type VaultCategory,
  type VaultEntry,
  type StoredPasskey,
  type PasskeyKind,
  type VaultMeta,
  clearActiveVault,
  replaceVaultSnapshot,
  readVaultSnapshot,
  vaultHasPasskeyWrap,
} from "./storage";
import { generateTotpSecretBase32, verifyTotp } from "./totp";
import { AppError, isAppError } from "./errors";
import { notifyLocaleChanged, subscribeLocaleChanged } from "./appLocale";
import { translate } from "./i18n/bundles";
import {
  detectBrowserLocale,
  LOCALE_STORAGE_KEY,
  normalizeLocale,
  persistStoredLocale,
  readStoredLocale,
  type Locale,
} from "./i18n/locale";
import { buildVaultBackupJson, parseVaultBackup } from "./vaultBackup";
import {
  buildSpreadsheetCsv,
  parseSpreadsheetCsv,
} from "./vaultSpreadsheet";
import {
  deleteRemoteVaultBackup,
  pushVaultBackupToCloud,
  type CloudPushResult,
  reconcileCloudVault,
} from "./cloudVault";
import { markCloudSyncPending } from "./cloudSyncPending";
import {
  CHECKOUT_COMPLETE_MESSAGE,
  clearCheckoutPending,
  finalizeCheckoutAfterPayment,
  isCheckoutPending,
  takeRememberedCheckoutSessionId,
} from "./checkoutReturn";
import { confirmCheckoutSession } from "./confirmCheckoutSession";
import {
  FREE_ENTRY_LIMIT,
  fetchUserEntitlement,
  isServerSessionRevoked,
  readCachedEntitlement,
  writeCachedEntitlement,
} from "./entitlements";
import { fetchIsAdmin } from "./adminApi";
import { isSupabaseConfigured } from "./supabaseClient";
import { isNativeApp } from "./platform";
import { isStoreSheetActive, STORE_PRO_GRANTED_EVENT } from "./storeSheetGuard";

export type VaultStatus = "loading" | "fresh" | "locked" | "unlocked";

export interface CloudSyncStatus {
  state: "idle" | "syncing" | "ok" | "error";
  /** Time of the last finished attempt. */
  at: number | null;
}

export type VaultSyncResult =
  | "remote_applied"
  | "local_pushed"
  | "unchanged"
  | "empty"
  | "offline"
  | "error";

export interface DecryptedEntry {
  id: string;
  categoryId: string;
  site: string;
  url: string;
  username: string;
  password: string;
  notes: string;
  memo: string;
  updatedAt: number;
}

interface VaultContextValue {
  initializationError: boolean;
  status: VaultStatus;
  meta: VaultMeta | null;
  entries: DecryptedEntry[];
  autoLockMinutes: number;

  setup: (
    masterPassword: string,
    autoLockMinutes: number
  ) => Promise<void>;
  registerPasskeyInSetup: (opts: {
    hints?: ("client-device" | "security-key" | "hybrid")[];
    label: string;
    kind?: PasskeyKind;
  }) => Promise<void>;
  /** Add another passkey while unlocked (Settings). Verifies PRF against existing wrap. */
  addPasskey: (opts: {
    hints?: ("client-device" | "security-key" | "hybrid")[];
    label: string;
    kind?: PasskeyKind;
  }) => Promise<void>;
  removePasskey: (credentialId: string) => Promise<void>;
  /** Complete PRF linking for a passkey saved after registration but before PRF succeeded. */
  completePasskeyPrf: (credentialId: string) => Promise<void>;
  /** OS may show `user-xxxxxxxx` until legacy passkeys are removed and re-added. */
  passkeyWebAuthnLabelNeedsRefresh: boolean;
  passkeyIdentityEmail: string | null;
  beginBackupTotpEnrollment: () => Promise<{ totpSecretBase32: string }>;
  confirmBackupTotpEnrollment: (code: string) => Promise<{ recoveryCodes: string[] }>;
  /** Skip authenticator enrollment; recovery codes are not needed without it. */
  skipBackupTotpEnrollment: () => Promise<void>;
  finalizeEnrollment: () => Promise<void>;
  /** Recovery code for the vault being set up; the same code until setup ends. */
  prepareSetupRecoveryCode: () => Promise<string>;
  /** A recovery code can open this vault when the master password is forgotten. */
  recoveryCodeAvailable: boolean;
  /** Read the current recovery code (vault must be unlocked). */
  revealRecoveryCode: () => Promise<string | null>;
  /** Create a recovery code; any earlier one stops working. */
  regenerateRecoveryCode: () => Promise<string>;
  /** Open the vault with the recovery code and set a new master password. */
  recoverWithCode: (code: string, newMasterPassword: string) => Promise<void>;
  changeMasterPassword: (current: string, next: string) => Promise<void>;
  abortSetup: () => Promise<void>;
  /** True while master-password setup is in progress (before finalize). */
  hasPendingSetup: boolean;
  isPasskeySupported: boolean;
  unlockWithPasskey: () => Promise<void>;
  unlock: (masterPassword: string, secondFactor?: string, mode?: "totp" | "recovery") => Promise<void>;
  lock: () => void;
  resetVault: () => Promise<void>;
  setAutoLockMinutes: (m: number) => Promise<void>;
  locale: Locale;
  setLocale: (l: Locale) => Promise<void>;
  t: (key: string, vars?: Record<string, string | number>) => string;

  /** Encrypted vault snapshot (JSON). Optional offline copy; same master password + 2FA. */
  exportBackup: () => Promise<string>;
  /** Replace local vault with backup; locks the app. */
  importBackup: (jsonText: string) => Promise<void>;
  /** Plaintext CSV for spreadsheet apps (Excel, Sheets). Vault must be unlocked. */
  exportSpreadsheet: () => Promise<string>;
  /** Replace all entries from a spreadsheet CSV; stays unlocked. */
  importSpreadsheet: (csvText: string) => Promise<void>;

  upsertEntry: (
    partial: Partial<DecryptedEntry> & { id?: string }
  ) => Promise<void>;
  removeEntry: (id: string) => Promise<void>;
  touchActivity: () => void;

  categories: VaultCategory[];
  setCategories: (next: VaultCategory[]) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;

  /** Cloud billing: one-time license removes the free entry cap. */
  licensed: boolean;
  /** Operator account (ADMIN_EMAILS) – unlimited entries, ADMIN badge. */
  isAdmin: boolean;
  /** Stripe checkout session id when licensed (for display in Settings). */
  licenseKey: string | null;
  entitlementLoaded: boolean;
  atEntryLimit: boolean;
  freeEntryLimit: number;
  refreshEntitlements: (opts?: { keepLoaded?: boolean }) => Promise<boolean>;
  /** After Stripe payment – confirms session, applies PRO immediately, refreshes entitlements. */
  finalizePaidCheckout: (sessionId?: string | null) => Promise<boolean>;
  /** Upload local vault to cloud (returns false when offline / server error). */
  syncCloudNow: () => Promise<boolean>;
  /** Reconcile with cloud now (flush local edits, then pull or push). */
  syncVaultNow: () => Promise<VaultSyncResult>;
  /** Outcome of the most recent cloud push or reconcile (manual or automatic). */
  cloudSync: CloudSyncStatus;

  /** Backup TOTP configured (empty when skipped during setup). */
  backupTotpEnabled: boolean;
  /** Unused recovery code count. */
  recoveryCodesRemaining: number;
  beginBackupTotpSettings: () => Promise<{ totpSecretBase32: string | null }>;
  confirmBackupTotpSettings: (code: string) => Promise<{ recoveryCodes: string[] }>;
  cancelBackupTotpSettings: () => void;
  regenerateRecoveryCodes: () => Promise<{ recoveryCodes: string[] }>;
}

const VaultContext = createContext<VaultContextValue | null>(null);

// In-memory only – never persisted.
interface Session {
  key: CryptoKey;
  /** Raw data-key bytes for first-time passkey wrap (auth v2). Cleared on lock. */
  dataKeyBytes: Uint8Array | null;
  totpSecret: string;
}

function clearSession(sessionRef: { current: Session | null }) {
  const s = sessionRef.current;
  if (s?.dataKeyBytes) {
    s.dataKeyBytes.fill(0);
  }
  sessionRef.current = null;
}

let recoveryUnlockQueue: Promise<void> = Promise.resolve();

// Module-level so Face ID / WebAuthn sheets cannot lock the vault even if the
// React tree remounts. iOS fires `beforeunload`/`pagehide` while the native
// sheet is up; locking then wipes the in-memory data key and the add-passkey
// flow returns to the lock screen with the credential never saved.
let passkeyCeremonyDepth = 0;

function isPasskeyCeremonyActive() {
  return passkeyCeremonyDepth > 0;
}

function beginPasskeyCeremony() {
  passkeyCeremonyDepth += 1;
}

function endPasskeyCeremony() {
  passkeyCeremonyDepth = Math.max(0, passkeyCeremonyDepth - 1);
}

/** A native sheet or payment flow owns the screen; idle and resume checks must not lock. */
function isExternalFlowActive() {
  return isPasskeyCeremonyActive() || isStoreSheetActive();
}

async function withRecoveryUnlockLock<T>(task: () => Promise<T>): Promise<T> {
  if (typeof navigator !== "undefined" && navigator.locks) {
    return navigator.locks.request("mypasswordvault-recovery-unlock", task);
  }

  const previous = recoveryUnlockQueue;
  let release!: () => void;
  recoveryUnlockQueue = new Promise<void>((resolve) => {
    release = resolve;
  });
  await previous;
  try {
    return await task();
  } finally {
    release();
  }
}

function resolvePasskeyIdentityForVault(
  userId: string | null,
  userEmail?: string | null,
  userDisplayName?: string | null,
) {
  const email = userEmail?.trim() || null;
  return resolvePasskeyUserIdentity({
    userId,
    email,
    displayName: userDisplayName,
  });
}

export function VaultProvider({
  userId,
  userEmail,
  userDisplayName,
  children,
}: {
  userId: string | null;
  userEmail?: string | null;
  userDisplayName?: string | null;
  children: React.ReactNode;
}) {
  const [initializationError, setInitializationError] = useState(false);
  const [status, setStatus] = useState<VaultStatus>("loading");
  const [pendingSetupActive, setPendingSetupActive] = useState(false);
  const [meta, setMeta] = useState<VaultMeta | null>(null);
  const [entries, setEntries] = useState<DecryptedEntry[]>([]);
  const sessionRef = useRef<Session | null>(null);
  const mountedRef = useRef(true);
  const settingsTotpPendingRef = useRef<string | null>(null);
  // During setup we may have a derived key but no committed meta yet.
  const pendingSetupRef = useRef<{
    passwordKey: CryptoKey;
    dataKey: CryptoKey;
    dataKeyBytes: Uint8Array;
    salt: Uint8Array;
    pbkdf2Iterations: number;
    passwordWrap: string;
    totpSecret: string;
    autoLockMinutes: number;
    passkeys: StoredPasskey[];
    prfSalt: string;
    passkeyDataKeyWrap?: string;
    recoveryCodeHashes: string[];
    recovery?: { code: string; fields: Required<RecoveryFields> };
  } | null>(null);
  const lastActivityRef = useRef<number>(Date.now());
  const autoLockMinutesRef = useRef(5);
  const userEmailRef = useRef(userEmail);
  userEmailRef.current = userEmail;
  const localeRef = useRef<Locale>("en");
  const pushDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cloudRefreshInFlightRef = useRef(false);
  /** Serialize meta read-modify-write so category edits are not clobbered by entry saves. */
  const metaWriteChainRef = useRef(Promise.resolve());

  const [locale, setLocaleState] = useState<Locale>(
    () => readStoredLocale() ?? detectBrowserLocale()
  );
  const [licensed, setLicensed] = useState(!isSupabaseConfigured);
  const [isAdmin, setIsAdmin] = useState(false);
  const [licenseKey, setLicenseKey] = useState<string | null>(null);
  const [entitlementLoaded, setEntitlementLoaded] = useState(
    !isSupabaseConfigured,
  );
  const [backupTotpEnabled, setBackupTotpEnabled] = useState(false);
  const entitlementRef = useRef({
    licensed: !isSupabaseConfigured,
    isAdmin: false,
    loaded: !isSupabaseConfigured,
  });

  useEffect(
    () => subscribeLocaleChanged((next) => setLocaleState(normalizeLocale(next))),
    []
  );

  useEffect(() => {
    entitlementRef.current = { licensed, isAdmin, loaded: entitlementLoaded };
  }, [licensed, isAdmin, entitlementLoaded]);

  const hasUnlimitedEntries = licensed || isAdmin;

  /** Last known plan for the current account; null until the server (or cache) has answered once. */
  const knownEntitlementRef = useRef<{ userId: string; licensed: boolean; isAdmin: boolean } | null>(null);
  const entitlementSeqRef = useRef(0);

  const applyLicensedOptimistic = useCallback((sessionId?: string | null) => {
    // Discard refreshes that started before the purchase was granted.
    entitlementSeqRef.current += 1;
    setLicensed(true);
    setEntitlementLoaded(true);
    if (sessionId?.startsWith("cs_")) {
      setLicenseKey(sessionId);
    }
    if (userId) {
      const isAdminNow = knownEntitlementRef.current?.userId === userId && knownEntitlementRef.current.isAdmin;
      knownEntitlementRef.current = { userId, licensed: true, isAdmin: isAdminNow };
      writeCachedEntitlement(userId, { licensed: true, isAdmin: isAdminNow });
    }
  }, [userId]);

  // Never flip a known plan back to "loading" or FREE because a refresh failed:
  // offline launches, server blips and app-resume races must keep PRO / ADMIN.
  const refreshEntitlements = useCallback(async (_opts?: { keepLoaded?: boolean }): Promise<boolean> => {
    if (!userId || !isSupabaseConfigured) {
      knownEntitlementRef.current = null;
      setLicensed(true);
      setIsAdmin(false);
      setLicenseKey(null);
      setEntitlementLoaded(true);
      return true;
    }
    if (knownEntitlementRef.current?.userId !== userId) {
      const cached = readCachedEntitlement(userId);
      knownEntitlementRef.current = cached ? { userId, ...cached } : null;
      setLicensed(cached?.licensed ?? false);
      setIsAdmin(cached?.isAdmin ?? false);
      setLicenseKey(null);
      setEntitlementLoaded(Boolean(cached));
    }
    const seq = ++entitlementSeqRef.current;
    const [entResult, adminResult, revokedResult] = await Promise.allSettled([
      fetchUserEntitlement(userId),
      fetchIsAdmin(),
      isServerSessionRevoked(),
    ]);
    const known = () =>
      knownEntitlementRef.current?.userId === userId ? knownEntitlementRef.current : null;
    const knownAnswer = () => Boolean(known()?.licensed || known()?.isAdmin);
    if (seq !== entitlementSeqRef.current) return knownAnswer();
    // auth-js emits SIGNED_OUT for a server-revoked session; keep the current plan until then.
    if (revokedResult.status === "fulfilled" && revokedResult.value) return knownAnswer();

    let ent = entResult.status === "fulfilled" ? entResult.value : null;
    if (entResult.status === "rejected") console.warn("refreshEntitlements", entResult.reason);
    if (ent && !ent.licensed && isCheckoutPending()) {
      const sid = takeRememberedCheckoutSessionId();
      try {
        if (sid && (await confirmCheckoutSession(sid))) {
          ent = await fetchUserEntitlement(userId);
          clearCheckoutPending();
        }
      } catch (e) {
        console.warn("refreshEntitlements checkout confirm", e);
      }
      if (seq !== entitlementSeqRef.current) return knownAnswer();
    }
    const adminFlag = adminResult.status === "fulfilled" ? adminResult.value : null;
    if (!ent && adminFlag === null) return knownAnswer();

    const prev = known();
    const next = {
      userId,
      licensed: ent ? ent.licensed : prev?.licensed ?? false,
      isAdmin: adminFlag ?? prev?.isAdmin ?? false,
    };
    knownEntitlementRef.current = next;
    writeCachedEntitlement(userId, { licensed: next.licensed, isAdmin: next.isAdmin });
    setLicensed(next.licensed);
    setIsAdmin(next.isAdmin);
    if (ent) setLicenseKey(ent.stripeCheckoutSessionId);
    if (ent || prev) setEntitlementLoaded(true);
    return next.licensed || next.isAdmin;
  }, [userId]);

  // Offline launch: retry as soon as the network comes back.
  useEffect(() => {
    if (!userId) return;
    const onOnline = () => void refreshEntitlements({ keepLoaded: true });
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, [userId, refreshEntitlements]);

  // The server has granted PRO for a store transaction (in-app purchase, restore, or a
  // re-delivered / Ask-to-Buy transaction verified in the background).
  useEffect(() => {
    if (!userId) return;
    const onGranted = () => {
      applyLicensedOptimistic();
      void refreshEntitlements();
    };
    window.addEventListener(STORE_PRO_GRANTED_EVENT, onGranted);
    return () => window.removeEventListener(STORE_PRO_GRANTED_EVENT, onGranted);
  }, [userId, refreshEntitlements, applyLicensedOptimistic]);

  const finalizePaidCheckout = useCallback(
    (sessionId?: string | null) =>
      finalizeCheckoutAfterPayment(
        refreshEntitlements,
        confirmCheckoutSession,
        sessionId,
        () => applyLicensedOptimistic(sessionId),
      ),
    [refreshEntitlements, applyLicensedOptimistic],
  );

  useEffect(() => {
    void refreshEntitlements();
  }, [refreshEntitlements]);

  // Native: re-sync PRO license from the signed-in account when returning to the app.
  useEffect(() => {
    if (!userId || !isNativeApp()) return;
    let remove: (() => void) | undefined;
    void import("@capacitor/app").then(({ App }) => {
      void App.addListener("appStateChange", ({ isActive }) => {
        if (isActive) void refreshEntitlements({ keepLoaded: true });
      }).then((h) => {
        remove = () => void h.remove();
      });
    });
    return () => remove?.();
  }, [userId, refreshEntitlements]);

  useEffect(() => {
    localeRef.current = locale;
  }, [locale]);

  /** Set below; lets a push that merged in another device's edits refresh the list. */
  const applyCloudResultRef = useRef<(result: CloudPushResult) => Promise<void>>(async () => {});

  const [cloudSync, setCloudSync] = useState<CloudSyncStatus>({
    state: "idle",
    at: null,
  });
  const markSyncStart = useCallback(() => {
    setCloudSync((s) => ({ ...s, state: "syncing" }));
  }, []);
  const markSyncDone = useCallback((ok: boolean) => {
    setCloudSync({ state: ok ? "ok" : "error", at: Date.now() });
  }, []);

  const pushToCloudTracked = useCallback(
    async (uid: string): Promise<CloudPushResult> => {
      markSyncStart();
      let result: CloudPushResult = "failed";
      try {
        result = await pushVaultBackupToCloud(uid);
        return result;
      } finally {
        markSyncDone(result !== "failed");
      }
    },
    [markSyncStart, markSyncDone],
  );

  const syncCloudNow = useCallback(async (): Promise<boolean> => {
    if (!userId) return true;
    const result = await pushToCloudTracked(userId);
    if (result === "remote_applied") await applyCloudResultRef.current(result);
    return result !== "failed";
  }, [userId, pushToCloudTracked]);

  const flushCloudPush = useCallback(async () => {
    if (!userId) return;
    const result = await pushToCloudTracked(userId);
    if (result === "remote_applied") await applyCloudResultRef.current(result);
  }, [userId, pushToCloudTracked]);

  const scheduleCloudPush = useCallback(() => {
    if (!userId) return;
    if (pushDebounceRef.current) clearTimeout(pushDebounceRef.current);
    pushDebounceRef.current = setTimeout(() => {
      pushDebounceRef.current = null;
      void flushCloudPush();
    }, 400);
  }, [userId, flushCloudPush]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (pushDebounceRef.current) clearTimeout(pushDebounceRef.current);
      clearSession(sessionRef);
      pendingSetupRef.current?.dataKeyBytes.fill(0);
      pendingSetupRef.current = null;
    };
  }, []);

  // ---- Meta storage boundary: encrypt category names at rest, decrypt on read ----
  // `id`/`updatedAt`/`salt`/etc. stay plaintext; only folder labels are protected,
  // matching the all-fields encryption used for entries.
  const encryptMetaForStorage = useCallback(
    async (m: VaultMeta, keyOverride?: CryptoKey): Promise<VaultMeta> => {
      return encryptMetaCategories(m, keyOverride ?? sessionRef.current?.key);
    },
    []
  );

  const decryptMetaFromStorage = useCallback(
    async (m: VaultMeta, keyOverride?: CryptoKey): Promise<VaultMeta> => {
      const key = keyOverride ?? sessionRef.current?.key;
      if (typeof m.categoriesEnc === "string" && m.categoriesEnc.length > 0) {
        if (!key) return { ...m, categories: [] };
        const categories = await decryptCategories(key, m.categoriesEnc);
        const { categoriesEnc: _drop, ...rest } = m;
        return { ...rest, categories };
      }
      return m;
    },
    []
  );

  const writeMeta = useCallback(
    async (m: VaultMeta, keyOverride?: CryptoKey): Promise<void> => {
      const encrypted = await encryptMetaForStorage(m, keyOverride);
      if (!mountedRef.current) throw new AppError("errors.locked");
      await putMetaRaw(encrypted);
    },
    [encryptMetaForStorage]
  );

  const readMeta = useCallback(
    async (keyOverride?: CryptoKey): Promise<VaultMeta | undefined> => {
      const m = await getMetaRaw();
      if (!m) return m;
      return decryptMetaFromStorage(m, keyOverride);
    },
    [decryptMetaFromStorage]
  );

  const runMetaWrite = useCallback(async <T,>(fn: () => Promise<T>): Promise<T> => {
    const previous = metaWriteChainRef.current;
    let release!: () => void;
    metaWriteChainRef.current = new Promise<void>((resolve) => {
      release = resolve;
    });
    await previous.catch(() => {});
    try {
      return await fn();
    } finally {
      release();
    }
  }, []);

  // Runs once per account: an email change on the same account must not re-lock the vault.
  useEffect(() => {
    let cancelled = false;
    const userEmail = userEmailRef.current;
    (async () => {
      let cloudFailed = false;
      try {
        if (userId) await reconcileCloudVault(userId, userEmail);
      } catch (e) {
        console.error("Cloud vault reconcile failed", e);
        cloudFailed = true;
      }
      if (cancelled) return;
      const stored = await getMetaRaw();
      if (userId && ((stored && resolveVaultOwner(stored) !== userId) || (!stored && cloudFailed))) {
        // Reconciliation may have failed offline. Never adopt another account's vault.
        setMeta(null);
        setEntries([]);
        setStatus("loading");
        setInitializationError(true);
        return;
      }
      const m = await readMeta();
      if (!m) {
        // Mid-setup: keep "fresh" without wiping in-progress enrollment state.
        setStatus("fresh");
        if (!pendingSetupRef.current) setMeta(null);
      } else {
        let activeMeta = m;
        const syncedPasskeys = syncPasskeyWebAuthnNamesToEmail(
          m.passkeys,
          userEmail,
        );
        if (syncedPasskeys) {
          activeMeta = stampVaultMetaForUser(
            { ...m, passkeys: syncedPasskeys, updatedAt: Date.now() },
            userId,
          );
          await writeMeta(activeMeta);
        } else if (userId) {
          const stamped = stampVaultMetaForUser(m, userId);
          if (stamped !== m) {
            activeMeta = stamped;
            await writeMeta(activeMeta);
          }
        }
        setMeta(activeMeta);
        if (activeMeta.locale) {
          const L = normalizeLocale(activeMeta.locale);
          setLocaleState(L);
          try {
            localStorage.setItem(LOCALE_STORAGE_KEY, L);
          } catch {
            /* ignore */
          }
        }
        setStatus("locked");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  // Keep UI in sync with the in-memory session (e.g. right after setup before re-lock).
  useEffect(() => {
    if (status !== "unlocked") return;
    const s = sessionRef.current;
    if (!s) return;
    setBackupTotpEnabled(s.totpSecret.length > 0);
  }, [status, meta]);

  const lockInternal = useCallback(() => {
    if (isPasskeyCeremonyActive()) {
      lastActivityRef.current = Date.now();
      return;
    }
    clearSession(sessionRef);
    settingsTotpPendingRef.current = null;
    setBackupTotpEnabled(false);
    setEntries([]);
    setStatus("locked");
  }, []);

  const lock = useCallback(() => {
    lockInternal();
  }, [lockInternal]);

  // Mobile OS timers are suspended in the background, so the inactivity interval below
  // cannot fire there. Re-check on return instead of locking on every exit: system sheets
  // (StoreKit, Play Billing, Face ID), file pickers and a quick copy/paste into another app
  // must not cost the user their master password inside the auto-lock window.
  useEffect(() => {
    if (!isNativeApp()) return;
    let disposed = false;
    let handle: { remove: () => Promise<void> } | undefined;
    void import("@capacitor/app").then(async ({ App }) => {
      const listener = await App.addListener("appStateChange", ({ isActive }) => {
        if (!isActive || !sessionRef.current || isExternalFlowActive()) return;
        const minutes = autoLockMinutesRef.current;
        if (minutes > 0 && Date.now() - lastActivityRef.current >= minutes * 60_000) {
          lockInternal();
        }
      });
      if (disposed) await listener.remove();
      else handle = listener;
    });
    return () => { disposed = true; void handle?.remove(); };
  }, [lockInternal]);

  useEffect(() => {
    autoLockMinutesRef.current = meta?.autoLockMinutes ?? 5;
  }, [meta?.autoLockMinutes]);

  // Auto-lock on inactivity.
  useEffect(() => {
    if (status !== "unlocked") return;
    const minutes = meta?.autoLockMinutes ?? 5;
    if (minutes <= 0) return;
    const interval = setInterval(() => {
      if (isExternalFlowActive()) {
        lastActivityRef.current = Date.now();
        return;
      }
      const idleMs = Date.now() - lastActivityRef.current;
      if (idleMs > minutes * 60_000) {
        lockInternal();
      }
    }, 15_000);
    return () => clearInterval(interval);
  }, [status, meta?.autoLockMinutes, lockInternal]);

  // bfcache / tab restore can revive the old React tree while beforeunload cleared the
  // in-memory crypto session – force lock so the grid is never shown without a key.
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden || isExternalFlowActive()) return;
      const minutes = meta?.autoLockMinutes ?? 5;
      if (minutes > 0 && Date.now() - lastActivityRef.current >= minutes * 60_000) lockInternal();
    };
    const onBeforeUnload = () => {
      if (isPasskeyCeremonyActive()) return;
      try {
        if (sessionStorage.getItem("mpw_checkout_pending") === "1") return;
      } catch {
        /* ignore */
      }
      lockInternal();
    };
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted && !isPasskeyCeremonyActive()) lockInternal();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("beforeunload", onBeforeUnload);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("beforeunload", onBeforeUnload);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [lockInternal, meta?.autoLockMinutes]);

  // Returning from Stripe in another tab: refresh license while vault stays unlocked.
  useEffect(() => {
    if (!userId || status !== "unlocked") return;
    const syncAfterCheckout = () => {
      try {
        if (sessionStorage.getItem("mpw_checkout_pending") !== "1") return;
      } catch {
        return;
      }
      void refreshEntitlements().then((lic) => {
        if (lic) {
          try {
            sessionStorage.removeItem("mpw_checkout_pending");
          } catch {
            /* ignore */
          }
        }
      });
    };
    window.addEventListener("focus", syncAfterCheckout);
    const onVis = () => {
      if (!document.hidden) syncAfterCheckout();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("focus", syncAfterCheckout);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [userId, status, refreshEntitlements]);

  // Payment completed in Stripe popup – stay on vault list, apply PRO on opener tab.
  useEffect(() => {
    if (!userId) return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      const data = e.data as { type?: string; sessionId?: string | null };
      if (data?.type !== CHECKOUT_COMPLETE_MESSAGE) return;
      const sid =
        typeof data.sessionId === "string" && data.sessionId.startsWith("cs_")
          ? data.sessionId
          : null;
      void finalizePaidCheckout(sid);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [userId, finalizePaidCheckout]);

  useLayoutEffect(() => {
    if (isPasskeyCeremonyActive()) return;
    if (status === "unlocked" && !sessionRef.current) {
      lockInternal();
    }
  }, [status, lockInternal]);

  const touchActivity = useCallback(() => {
    lastActivityRef.current = Date.now();
  }, []);

  // Count input anywhere in the unlocked app (Settings, dialogs, drawers), not just the list.
  useEffect(() => {
    if (status !== "unlocked") return;
    const opts = { capture: true, passive: true } as const;
    const events = ["pointerdown", "pointermove", "keydown", "touchstart", "wheel", "scroll"] as const;
    for (const ev of events) window.addEventListener(ev, touchActivity, opts);
    return () => {
      for (const ev of events) window.removeEventListener(ev, touchActivity, opts);
    };
  }, [status, touchActivity]);

  const setLocale = useCallback(async (next: Locale) => {
    const L = normalizeLocale(next);
    setLocaleState(L);
    persistStoredLocale(L);
    notifyLocaleChanged(L);
    const m = await readMeta();
    if (m) {
      const updated: VaultMeta = { ...m, locale: L, updatedAt: Date.now() };
      await writeMeta(updated);
      setMeta(updated);
      await flushCloudPush();
    }
  }, [flushCloudPush]);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) =>
      translate(locale, key, vars),
    [locale]
  );

  const loadEntries = useCallback(async (key: CryptoKey) => {
    const raw = await listEntries();
    const decrypted: DecryptedEntry[] = [];
    for (const e of raw) {
      let secret: Awaited<ReturnType<typeof decryptEntry>>;
      try {
        secret = await decryptEntry(key, e);
      } catch (err) {
        // Keep the row on disk and in the cloud snapshot; one damaged entry must not block unlock.
        console.error("Skipping undecryptable vault entry", e.id, err);
        continue;
      }
      decrypted.push({
        id: e.id,
        categoryId: secret.categoryId,
        site: secret.site,
        url: secret.url,
        username: secret.username,
        password: secret.password,
        notes: secret.notes,
        memo: secret.memo,
        updatedAt: e.updatedAt,
      });
    }
    if (sessionRef.current?.key === key) setEntries(decrypted);
  }, []);

  /**
   * Re-encrypt any legacy plaintext rows into the all-fields-encrypted format.
   * One-time per device; bumps updatedAt so the encrypted copy wins LWW sync and
   * upgrades the cloud snapshot too. Returns true if anything was migrated.
   */
  const migrateLegacyEntries = useCallback(
    async (key: CryptoKey): Promise<boolean> => {
      const raw = await listEntries();
      let migrated = false;
      for (const e of raw) {
        if (isEncryptedEntry(e)) continue;
        try {
          const secret = await decryptEntry(key, e);
          const row = await buildEncryptedEntryRow(key, e.id, Date.now(), secret);
          await putEntry(row);
          migrated = true;
        } catch (err) {
          console.error("Skipping legacy entry migration", e.id, err);
        }
      }
      return migrated;
    },
    []
  );

  const applyCloudResult = useCallback(async (result: CloudPushResult) => {
    if (result !== "remote_applied" && result !== "local_pushed") return;
    if (result === "remote_applied" && sessionRef.current) {
      const raw = await getMetaRaw();
      try {
        if (!raw || await decryptString(sessionRef.current.key, raw.verifier) !== VERIFIER_PLAINTEXT) {
          throw new AppError("errors.locked");
        }
      } catch {
        // The cloud vault was re-created with a different key; the open session cannot read it.
        lockInternal();
        setMeta(raw ?? null);
        return;
      }
    }
    const m = await readMeta();
    if (m) setMeta(m);
    const session = sessionRef.current;
    if (session) await loadEntries(session.key);
  }, [loadEntries, lockInternal, readMeta]);

  useEffect(() => {
    applyCloudResultRef.current = applyCloudResult;
  }, [applyCloudResult]);

  const runCloudVaultSync = useCallback(async (): Promise<VaultSyncResult> => {
    if (!userId || !isSupabaseConfigured) return "empty";
    if (typeof navigator !== "undefined" && !navigator.onLine) return "offline";

    if (pushDebounceRef.current) {
      clearTimeout(pushDebounceRef.current);
      pushDebounceRef.current = null;
      await flushCloudPush();
    }

    const result = await reconcileCloudVault(userId, userEmail);
    await applyCloudResult(result);
    return result;
  }, [userId, userEmail, flushCloudPush, applyCloudResult]);

  const syncVaultNow = useCallback(async (): Promise<VaultSyncResult> => {
    if (cloudRefreshInFlightRef.current) return "unchanged";
    cloudRefreshInFlightRef.current = true;
    markSyncStart();
    try {
      const result = await runCloudVaultSync();
      markSyncDone(true);
      return result;
    } catch (e) {
      console.error("Cloud vault sync failed", e);
      markSyncDone(false);
      if (userId && (await readMeta())) {
        markCloudSyncPending(userId);
      }
      return "error";
    } finally {
      cloudRefreshInFlightRef.current = false;
    }
  }, [runCloudVaultSync, userId, markSyncStart, markSyncDone]);

  const refreshCloudVault = useCallback(async () => {
    if (isPasskeyCeremonyActive()) return;
    if (cloudRefreshInFlightRef.current) return;
    cloudRefreshInFlightRef.current = true;
    try {
      await runCloudVaultSync();
      markSyncDone(true);
    } catch (e) {
      console.error("Cloud vault refresh failed", e);
      markSyncDone(false);
      if (userId && (await readMeta())) {
        markCloudSyncPending(userId);
      }
    } finally {
      cloudRefreshInFlightRef.current = false;
    }
  }, [runCloudVaultSync, userId, markSyncDone]);

  const CLOUD_POLL_MS = 15_000;

  useEffect(() => {
    if (!userId || !isSupabaseConfigured) return;

    const tick = () => {
      if (typeof navigator !== "undefined" && !navigator.onLine) return;
      void refreshCloudVault();
    };

    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    const onOnline = () => tick();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", onOnline);

    const interval = window.setInterval(tick, CLOUD_POLL_MS);

    let removeAppListener: (() => void) | undefined;
    if (isNativeApp()) {
      void import("@capacitor/app").then(({ App }) => {
        void App.addListener("appStateChange", ({ isActive }) => {
          if (isActive) tick();
        }).then((h) => {
          removeAppListener = () => void h.remove();
        });
      });
    }

    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", onOnline);
      clearInterval(interval);
      removeAppListener?.();
    };
  }, [userId, refreshCloudVault]);

  const setup = useCallback(
    async (masterPassword: string, autoLockMinutes: number) => {
      const issue = masterPasswordIssue(masterPassword);
      if (issue) throw new AppError(issue);
      const {
        salt,
        passwordKey,
        dataKey,
        dataKeyBytes,
        passwordWrap,
        iterations,
      } = await createAuthV2Material(masterPassword);
      pendingSetupRef.current = {
        passwordKey,
        dataKey,
        dataKeyBytes,
        salt,
        pbkdf2Iterations: iterations,
        passwordWrap,
        totpSecret: "",
        autoLockMinutes,
        passkeys: [],
        prfSalt: newPrfSalt(),
        recoveryCodeHashes: [],
      };
      setPendingSetupActive(true);
    },
    []
  );

  const runPasskeyCeremony = useCallback(async <T,>(
    task: () => Promise<T>,
  ): Promise<T> => {
    beginPasskeyCeremony();
    lastActivityRef.current = Date.now();
    try {
      return await task();
    } finally {
      lastActivityRef.current = Date.now();
      endPasskeyCeremony();
      const session = sessionRef.current;
      if (session) {
        setBackupTotpEnabled(session.totpSecret.length > 0);
        setStatus((current) => (current === "locked" ? "unlocked" : current));
      }
    }
  }, []);

  const registerPasskeyInSetup = useCallback(
    async (opts: {
      hints?: ("client-device" | "security-key" | "hybrid")[];
      label: string;
      kind?: PasskeyKind;
    }) =>
      runPasskeyCeremony(async () => {
        const pending = pendingSetupRef.current;
        if (!pending) throw new AppError("errors.noPendingSetup");
        if (!userId) throw new AppError("errors.passkeyNeedsSignIn");
        const webAuthnUser = resolvePasskeyIdentityForVault(
          userId,
          userEmail,
          userDisplayName,
        );
        const { passkey, prfBytes: regPrf } = await registerVaultPasskey({
          userId,
          userName: webAuthnUser.name,
          userDisplayName: webAuthnUser.displayName,
          excludeCredentialIds: pending.passkeys.map((p) => p.id),
          prfSaltB64: pending.prfSalt,
          hints: opts.hints,
          label: opts.label,
          kind: opts.kind,
        });
        pending.passkeys.push(passkey);
        let prfBytes = regPrf;
        if (!prfBytes) {
          // Second biometrics prompt on some platforms – keep the pending passkey
          // until PRF succeeds so a cancel does not wipe setup progress.
          try {
            prfBytes = await derivePrfAfterRegistration(passkey, pending.prfSalt);
          } catch (err) {
            pending.passkeys.pop();
            throw err;
          }
        }
        if (prfBytes) {
          const wrap = await wrapDataKeyWithPrf(prfBytes, pending.dataKeyBytes);
          passkey.dataKeyWrap = wrap;
          pending.passkeyDataKeyWrap ??= wrap;
        } else {
          pending.passkeys.pop();
          throw new AppError("errors.passkeySetupPrf");
        }
      }),
    [userId, userEmail, userDisplayName, runPasskeyCeremony]
  );

  const completePasskeyPrf = useCallback(
    async (credentialId: string) =>
      runPasskeyCeremony(async () => {
      if (!sessionRef.current) throw new AppError("errors.locked");
      const m = (await readMeta()) ?? meta;
      if (!m || !isAuthV2(m)) throw new AppError("errors.passkeyNoPasswordless");
      if (!m.prfSalt) {
        throw new AppError("errors.passkeyNoPasswordless");
      }
      const existing = m.passkeys ?? [];
      const passkey = existing.find((p) => p.id === credentialId);
      if (!passkey || passkey.prfVerified !== false) {
        throw new AppError("errors.passkeyFailed");
      }

      let prfBytes = await derivePrfAfterRegistration(passkey, m.prfSalt);
      if (!prfBytes) {
        throw new AppError(
          resolvePasskeyKind(passkey) === "hybrid"
            ? "errors.passkeyHybridPrfPending"
            : "errors.passkeySetupPrf",
        );
      }

      const sessionBytes = sessionRef.current.dataKeyBytes;
      if (!sessionBytes?.length) {
        throw new AppError("errors.passkeyRelockRequired");
      }
      const ownWrap = await wrapDataKeyWithPrf(prfBytes, sessionBytes);
      const passkeyDataKeyWrap = m.passkeyDataKeyWrap ?? ownWrap;

      const { dataKey } = await dataKeyFromPrfWrap(prfBytes, ownWrap);
      let verified: string;
      try {
        verified = await decryptString(dataKey, m.verifier);
      } catch {
        throw new AppError("errors.passkeyFailed");
      }
      if (verified !== VERIFIER_PLAINTEXT) {
        throw new AppError(
          resolvePasskeyKind(passkey) === "hybrid"
            ? "errors.passkeyHybridPrfPending"
            : "errors.passkeySetupPrf",
        );
      }

      if (!sessionRef.current) throw new AppError("errors.locked");
      const latest = (await readMeta()) ?? m;
      const latestPasskeys = latest.passkeys ?? [];
      const linked = latestPasskeys.map((p) =>
        p.id === credentialId
          ? { ...p, prfVerified: true, dataKeyWrap: ownWrap }
          : p,
      );
      const updated: VaultMeta = {
        ...latest,
        passkeyDataKeyWrap: latest.passkeyDataKeyWrap ?? passkeyDataKeyWrap,
        passkeys: linked,
        updatedAt: Date.now(),
      };
      await writeMeta(updated);
      setMeta(updated);
      await flushCloudPush();
      }),
    [meta, flushCloudPush, runPasskeyCeremony],
  );

  const addPasskey = useCallback(
    async (opts: {
      hints?: ("client-device" | "security-key" | "hybrid")[];
      label: string;
      kind?: PasskeyKind;
    }) =>
      runPasskeyCeremony(async () => {
      if (!sessionRef.current) throw new AppError("errors.locked");
      const m = (await readMeta()) ?? meta;
      if (!m || !isAuthV2(m)) throw new AppError("errors.passkeyNoPasswordless");
      const existing = m.passkeys ?? [];
      // First passkey on this vault: allow even when wrap does not exist yet.
      if (existing.length > 0 && !passkeyRegisteredForCurrentSite(m)) {
        throw new AppError("errors.passkeyWrongDomain");
      }
      if (!userId) throw new AppError("errors.passkeyNeedsSignIn");

      const pendingHybrid = existing.find(
        (p) =>
          resolvePasskeyKind(p) === "hybrid" && p.prfVerified === false,
      );
      if (opts.kind === "hybrid" && pendingHybrid) {
        await completePasskeyPrf(pendingHybrid.id);
        return;
      }

      const prfSalt = m.prfSalt || newPrfSalt();
      let dataKeyBytes: Uint8Array | null = null;
      try {
      {
        const raw = sessionRef.current.dataKeyBytes;
        if (!raw?.length) {
          throw new AppError("errors.passkeyRelockRequired");
        }
        // Copy so a lifecycle lock cannot zero the bytes we need to wrap.
        dataKeyBytes = raw.slice();
      }

      const webAuthnUser = resolvePasskeyIdentityForVault(
        userId,
        userEmail,
        userDisplayName,
      );
      let passkey: StoredPasskey;
      let regPrf: Uint8Array | null;
      try {
        const registered = await registerVaultPasskey({
        userId,
        userName: webAuthnUser.name,
        userDisplayName: webAuthnUser.displayName,
        excludeCredentialIds: existing.map((p) => p.id),
        prfSaltB64: prfSalt,
        hints: opts.hints,
        label: opts.label,
        kind: opts.kind,
        });
        passkey = registered.passkey;
        regPrf = registered.prfBytes;
      } catch (err) {
        dataKeyBytes?.fill(0);
        if (isAppError(err) && err.code === "errors.passkeyInvalidState") {
          const fresh = (await readMeta()) ?? meta;
          const orphan = fresh?.passkeys?.find((p) => p.prfVerified === false);
          if (orphan) {
            if (!sessionRef.current) {
              throw new AppError("errors.passkeyLockedDuringSetup");
            }
            await completePasskeyPrf(orphan.id);
            return;
          }
        }
        throw err;
      }

      const pendingEntry: StoredPasskey = { ...passkey, prfVerified: false };
      // Registration can hand control to iOS for several seconds. Re-read the
      // vault before committing so recently configured TOTP/recovery metadata
      // can never be replaced by the pre-ceremony React snapshot.
      const latest = (await readMeta()) ?? m;
      if (!isAuthV2(latest)) {
        dataKeyBytes?.fill(0);
        throw new AppError("errors.passkeyNoPasswordless");
      }
      const latestPasskeys = latest.passkeys ?? [];
      const withPending: VaultMeta = {
        ...latest,
        prfSalt,
        passkeys: [
          ...latestPasskeys.filter((p) => p.id !== pendingEntry.id),
          pendingEntry,
        ],
        passkeyRpId: currentPasskeyRpId(),
        updatedAt: Date.now(),
      };
      await writeMeta(withPending);
      if (sessionRef.current) setMeta(withPending);

      if (!sessionRef.current) {
        dataKeyBytes?.fill(0);
        throw new AppError("errors.passkeyLockedDuringSetup");
      }

      let prfBytes = regPrf;
      if (!prfBytes) {
        prfBytes = await derivePrfAfterRegistration(passkey, prfSalt);
      }
      if (!prfBytes) {
        dataKeyBytes?.fill(0);
        throw new AppError(
          opts.kind === "hybrid"
            ? "errors.passkeyHybridPrfPending"
            : "errors.passkeySetupPrf",
        );
      }

      const wrapBytes = dataKeyBytes ?? sessionRef.current.dataKeyBytes;
      if (!wrapBytes?.length) {
        dataKeyBytes?.fill(0);
        throw new AppError("errors.passkeyLockedDuringSetup");
      }
      const ownWrap = await wrapDataKeyWithPrf(prfBytes, wrapBytes);
      const passkeyDataKeyWrap = latest.passkeyDataKeyWrap ?? ownWrap;

      const unwrapped = await dataKeyFromPrfWrap(prfBytes, ownWrap);
      let verified: string;
      try {
        verified = await decryptString(unwrapped.dataKey, latest.verifier);
      } catch {
        dataKeyBytes?.fill(0);
        throw new AppError("errors.passkeyFailed");
      }
      if (verified !== VERIFIER_PLAINTEXT) {
        dataKeyBytes?.fill(0);
        throw new AppError(
          opts.kind === "hybrid"
            ? "errors.passkeyHybridPrfPending"
            : "errors.passkeySetupPrf",
        );
      }

      if (!sessionRef.current) {
        dataKeyBytes?.fill(0);
        throw new AppError("errors.passkeyLockedDuringSetup");
      }
      const linked = (withPending.passkeys ?? []).map((p) =>
        p.id === passkey.id
          ? { ...p, prfVerified: true, dataKeyWrap: ownWrap }
          : p,
      );
      const updated: VaultMeta = {
        ...withPending,
        passkeyDataKeyWrap,
        passkeys: linked,
        updatedAt: Date.now(),
      };
      await writeMeta(updated);
      setMeta(updated);
      dataKeyBytes?.fill(0);
      await flushCloudPush();
      } finally {
        dataKeyBytes?.fill(0);
      }
      }),
    [meta, userId, userEmail, userDisplayName, flushCloudPush, completePasskeyPrf, runPasskeyCeremony]
  );

  const removePasskey = useCallback(
    async (credentialId: string) => {
      if (status !== "unlocked") throw new AppError("errors.locked");
      const m = meta ?? (await readMeta());
      if (!m || !isAuthV2(m)) throw new AppError("errors.passkeyNoPasswordless");
      const existing = m.passkeys ?? [];
      const next = existing.filter((p) => p.id !== credentialId);
      if (next.length === existing.length) {
        throw new AppError("errors.passkeyFailed");
      }
      // Keep the shared wrap usable by older app versions: point it at a
      // remaining passkey's own wrap when one exists.
      const fallbackWrap = next.find((p) => p.dataKeyWrap)?.dataKeyWrap;
      const updated: VaultMeta = {
        ...m,
        passkeys: next,
        passkeyDataKeyWrap:
          next.length === 0 ? undefined : (fallbackWrap ?? m.passkeyDataKeyWrap),
        updatedAt: Date.now(),
      };
      await writeMeta(updated);
      setMeta(updated);
      await flushCloudPush();
    },
    [status, meta, flushCloudPush],
  );

  const beginBackupTotpSettings = useCallback(async () => {
    if (status !== "unlocked" || !sessionRef.current) {
      throw new AppError("errors.locked");
    }
    if (sessionRef.current.totpSecret) {
      setBackupTotpEnabled(true);
      return { totpSecretBase32: null };
    }
    const totpSecret = generateTotpSecretBase32();
    settingsTotpPendingRef.current = totpSecret;
    return { totpSecretBase32: totpSecret };
  }, [status]);

  const cancelBackupTotpSettings = useCallback(() => {
    settingsTotpPendingRef.current = null;
  }, []);

  const confirmBackupTotpSettings = useCallback(
    async (code: string) => {
      if (status !== "unlocked" || !sessionRef.current) {
        throw new AppError("errors.locked");
      }
      const pending = settingsTotpPendingRef.current;
      if (!pending) throw new AppError("errors.noPendingTotp");
      if (!verifyTotp(pending, code)) {
        throw new AppError("errors.invalidOtp");
      }
      const m = meta ?? (await readMeta());
      if (!m) throw new AppError("errors.notInitialized");
      const totpEnc = await encryptString(sessionRef.current.key, pending);
      const recoveryCodes = generateRecoveryCodes();
      const recoveryCodeHashes = await hashRecoveryCodes(recoveryCodes);
      const updated: VaultMeta = {
        ...m,
        totpSecret: totpEnc,
        recoveryCodeHashes,
        requireSecondFactorAtUnlock: true,
        updatedAt: Date.now(),
      };
      await writeMeta(updated);
      sessionRef.current.totpSecret = pending;
      settingsTotpPendingRef.current = null;
      setBackupTotpEnabled(true);
      setMeta(updated);
      await flushCloudPush();
      return { recoveryCodes };
    },
    [status, meta, flushCloudPush]
  );

  const regenerateRecoveryCodes = useCallback(async () => {
    if (status !== "unlocked" || !sessionRef.current) {
      throw new AppError("errors.locked");
    }
    const m = meta ?? (await readMeta());
    if (!m) throw new AppError("errors.notInitialized");
    const recoveryCodes = generateRecoveryCodes();
    const recoveryCodeHashes = await hashRecoveryCodes(recoveryCodes);
    const updated: VaultMeta = {
      ...m,
      recoveryCodeHashes,
      updatedAt: Date.now(),
    };
    await writeMeta(updated);
    setMeta(updated);
    await flushCloudPush();
    return { recoveryCodes };
  }, [status, meta, flushCloudPush]);

  const revealRecoveryCode = useCallback(async () => {
    const session = sessionRef.current;
    if (!session) throw new AppError("errors.locked");
    const m = await readMeta();
    return m ? readRecoveryKeyCode(m, session.key) : null;
  }, [readMeta]);

  const regenerateRecoveryCode = useCallback(async () => {
    const session = sessionRef.current;
    if (!session?.dataKeyBytes?.length) throw new AppError("errors.locked");
    const { code, fields } = await createRecoveryKey(session.key, session.dataKeyBytes);
    await runMetaWrite(async () => {
      const m = await readMeta();
      if (!m) throw new AppError("errors.notInitialized");
      const updated: VaultMeta = { ...m, ...fields, updatedAt: Date.now() };
      await writeMeta(updated);
      setMeta(updated);
    });
    await flushCloudPush();
    return code;
  }, [flushCloudPush, readMeta, runMetaWrite, writeMeta]);

  const changeMasterPassword = useCallback(
    async (current: string, next: string) => {
      const session = sessionRef.current;
      if (!session?.dataKeyBytes?.length) throw new AppError("errors.locked");
      const issue = masterPasswordIssue(next);
      if (issue) throw new AppError(issue);
      const stored = await readMeta();
      if (!stored) throw new AppError("errors.notInitialized");
      const checked = await assertMasterPassword(stored, current);
      checked.dataKeyBytes?.fill(0);
      const wrapped = await rewrapWithMasterPassword(next, session.dataKeyBytes);
      await runMetaWrite(async () => {
        const m = await readMeta();
        if (!m) throw new AppError("errors.notInitialized");
        const updated: VaultMeta = { ...m, ...wrapped, updatedAt: Date.now() };
        await writeMeta(updated);
        setMeta(updated);
      });
      await flushCloudPush();
    },
    [flushCloudPush, readMeta, runMetaWrite, writeMeta],
  );

  const prepareSetupRecoveryCode = useCallback(async () => {
    const pending = pendingSetupRef.current;
    if (!pending) throw new AppError("errors.noPendingSetup");
    pending.recovery ??= await createRecoveryKey(pending.dataKey, pending.dataKeyBytes);
    return pending.recovery.code;
  }, []);

  const beginBackupTotpEnrollment = useCallback(async () => {
    const pending = pendingSetupRef.current;
    if (!pending) throw new AppError("errors.noPendingSetup");
    const totpSecret = generateTotpSecretBase32();
    pending.totpSecret = totpSecret;
    return { totpSecretBase32: totpSecret };
  }, []);

  const confirmBackupTotpEnrollment = useCallback(async (code: string) => {
    const pending = pendingSetupRef.current;
    if (!pending) throw new AppError("errors.noPendingSetup");
    if (!verifyTotp(pending.totpSecret, code)) {
      throw new AppError("errors.invalidOtp");
    }
    const recoveryCodes = generateRecoveryCodes();
    pending.recoveryCodeHashes = await hashRecoveryCodes(recoveryCodes);
    return { recoveryCodes };
  }, []);

  const skipBackupTotpEnrollment = useCallback(async () => {
    const pending = pendingSetupRef.current;
    if (!pending) throw new AppError("errors.noPendingSetup");
    pending.totpSecret = "";
    pending.recoveryCodeHashes = [];
  }, []);

  const finalizeEnrollment = useCallback(async () => {
    const pending = pendingSetupRef.current;
    if (!pending) throw new AppError("errors.noPendingSetup");
    const verifierEnc = await encryptString(pending.dataKey, VERIFIER_PLAINTEXT);
    const totpEnc = await encryptString(pending.dataKey, pending.totpSecret);
    const now = Date.now();
    const m = stampVaultMetaForUser(
      {
        id: "vault",
        authVersion: 2,
        salt: toBase64(pending.salt),
        pbkdf2Iterations: pending.pbkdf2Iterations,
        passwordWrap: pending.passwordWrap,
        passkeyDataKeyWrap: pending.passkeyDataKeyWrap,
        prfSalt: pending.prfSalt,
        passkeys: pending.passkeys,
        passkeyRpId: currentPasskeyRpId(),
        recoveryCodeHashes: pending.recoveryCodeHashes,
        ...pending.recovery?.fields,
        verifier: verifierEnc,
        totpSecret: totpEnc,
        totpLabel: TOTP_BACKUP_ACCOUNT,
        requireSecondFactorAtUnlock: pending.totpSecret.length > 0,
        autoLockMinutes: pending.autoLockMinutes,
        locale: localeRef.current,
        categories: [],
        createdAt: now,
        updatedAt: now,
      },
      userId,
    );
    await writeMeta(m, pending.dataKey);
    sessionRef.current = {
      key: pending.dataKey,
      dataKeyBytes: pending.dataKeyBytes,
      totpSecret: pending.totpSecret,
    };
    pendingSetupRef.current = null;
    setPendingSetupActive(false);
    setBackupTotpEnabled(pending.totpSecret.length > 0);
    setMeta(m);
    setEntries([]);
    lastActivityRef.current = Date.now();
    setStatus("unlocked");
    await flushCloudPush();
    void refreshEntitlements();
  }, [flushCloudPush, refreshEntitlements, userId]);

  const abortSetup = useCallback(async () => {
    pendingSetupRef.current = null;
    setPendingSetupActive(false);
  }, []);

  const finishUnlock = useCallback(
    async (
      m: VaultMeta,
      dataKey: CryptoKey,
      totpSecret: string,
      dataKeyBytes: Uint8Array | null = null,
    ) => {
      if (!mountedRef.current) throw new AppError("errors.locked");
      let activeMeta = m;
      const syncedPasskeys = syncPasskeyWebAuthnNamesToEmail(
        m.passkeys,
        userEmail,
      );
      if (syncedPasskeys) {
        activeMeta = stampVaultMetaForUser(
          { ...m, passkeys: syncedPasskeys, updatedAt: Date.now() },
          userId,
        );
        await writeMeta(activeMeta);
      } else if (userId) {
        const stamped = stampVaultMetaForUser(m, userId);
        if (stamped !== m) {
          activeMeta = stamped;
          await writeMeta(activeMeta);
        }
      }
      try {
        if (!mountedRef.current) throw new AppError("errors.locked");
        sessionRef.current = { key: dataKey, dataKeyBytes, totpSecret };
        setBackupTotpEnabled(totpSecret.length > 0);
        // Keep the plaintext capability marker and recovery codes consistent
        // with the encrypted authenticator secret.
        if (totpSecret.length > 0 && activeMeta.requireSecondFactorAtUnlock !== true) {
          activeMeta = {
            ...activeMeta,
            requireSecondFactorAtUnlock: true,
            updatedAt: Date.now(),
          };
          await writeMeta(activeMeta);
        } else if (
          totpSecret.length === 0 &&
          (activeMeta.requireSecondFactorAtUnlock === true ||
            (activeMeta.recoveryCodeHashes?.length ?? 0) > 0)
        ) {
          activeMeta = {
            ...activeMeta,
            requireSecondFactorAtUnlock: false,
            recoveryCodeHashes: [],
            updatedAt: Date.now(),
          };
          await writeMeta(activeMeta);
        }
        lastActivityRef.current = Date.now();
        const migratedEntries = await migrateLegacyEntries(dataKey);
        // Now that the key is available, surface plaintext category names and
        // migrate any legacy plaintext categories to encrypted-at-rest form.
        const needCategoryMigration = typeof activeMeta.categoriesEnc !== "string";
        const decryptedMeta = await decryptMetaFromStorage(activeMeta, dataKey);
        let finalMeta = decryptedMeta;
        if (migratedEntries || needCategoryMigration) {
          finalMeta = stampVaultMetaForUser(
            { ...decryptedMeta, updatedAt: Date.now() },
            userId
          );
          await writeMeta(finalMeta, dataKey);
        }
        setMeta(finalMeta);
        await loadEntries(dataKey);
        if (sessionRef.current?.key !== dataKey) throw new AppError("errors.locked");
        setStatus("unlocked");
        if (migratedEntries || needCategoryMigration) {
          await flushCloudPush();
        }
        void refreshEntitlements();
      } catch (error) {
        if (sessionRef.current?.key === dataKey) clearSession(sessionRef);
        dataKeyBytes?.fill(0);
        setEntries([]);
        setBackupTotpEnabled(false);
        setStatus("locked");
        throw error;
      }
    },
    [
      loadEntries,
      migrateLegacyEntries,
      decryptMetaFromStorage,
      writeMeta,
      flushCloudPush,
      refreshEntitlements,
      userEmail,
      userId,
    ]
  );

  const unlockWithPasskey = useCallback(async () => {
    const m = await readMeta();
    if (!m || !isAuthV2(m)) throw new AppError("errors.passkeyNoPasswordless");
    if (!m.passkeys?.length || !m.prfSalt) {
      throw new AppError("errors.noPasskeyRegistered");
    }
    if (!passkeyRegisteredForCurrentSite(m)) {
      throw new AppError("errors.passkeyWrongDomain");
    }
    if (!vaultHasPasskeyWrap(m)) {
      throw new AppError("errors.passkeyNoPasswordless");
    }
    // A credential left over from an interrupted add (prfVerified === false)
    // cannot unwrap the data key – keep it out of the OS account picker.
    const usablePasskeys = m.passkeys.filter((p) => p.prfVerified !== false);
    if (!usablePasskeys.length) {
      throw new AppError("errors.noPasskeyRegistered");
    }
    const { authentication, passkey } = await authenticateVaultPasskey(
      usablePasskeys,
      m.prfSalt
    );
    const prfBytes = readPrfFirst(
      authentication.clientExtensionResults as Record<string, unknown>
    );
    if (!prfBytes) throw new AppError("errors.passkeyNoPasswordless");
    const stored = m.passkeys.find((p) => p.id === passkey.id);
    const wraps = [stored?.dataKeyWrap, m.passkeyDataKeyWrap].filter(
      (w): w is string => typeof w === "string" && w.length > 0,
    );
    let unlocked: { dataKey: CryptoKey; dataKeyBytes: Uint8Array } | null = null;
    for (const wrap of wraps) {
      try {
        const candidate = await dataKeyFromPrfWrap(prfBytes, wrap);
        if ((await decryptString(candidate.dataKey, m.verifier)) === VERIFIER_PLAINTEXT) {
          unlocked = candidate;
          break;
        }
        candidate.dataKeyBytes.fill(0);
      } catch {
        // This wrap belongs to a different credential.
      }
    }
    if (!unlocked) throw new AppError("errors.passkeyFailed");
    const { dataKey, dataKeyBytes } = unlocked;
    const totpSecret = await decryptString(dataKey, m.totpSecret);
    const updated: VaultMeta = {
      ...m,
      passkeys: m.passkeys.map((p) =>
        p.id === passkey.id ? { ...passkey } : p
      ),
      updatedAt: Date.now(),
    };
    await writeMeta(updated);
    await finishUnlock(updated, dataKey, totpSecret, dataKeyBytes);
    await flushCloudPush();
  }, [finishUnlock, flushCloudPush]);

  const unlock = useCallback(
    async (
      masterPassword: string,
      secondFactor?: string,
      mode?: "totp" | "recovery"
    ) => {
      const m = await readMeta();
      if (!m) throw new AppError("errors.notInitialized");

      // A recovery code replaces TOTP, but never the master password.
      if (mode === "recovery") {
        return withRecoveryUnlockLock(async () => {
          if (!secondFactor) throw new AppError("errors.invalidRecoveryCode");

          // Re-read after acquiring the cross-tab lock so a code consumed by
          // another concurrent request cannot be accepted from stale metadata.
          const latest = await readMeta();
          if (!latest) throw new AppError("errors.notInitialized");
          const { dataKey, dataKeyBytes } = await assertMasterPassword(
            latest,
            masterPassword,
          );
          const totpSecret = await decryptString(dataKey, latest.totpSecret);
          if (!totpSecret) throw new AppError("errors.invalidRecoveryCode");

          const hashes = latest.recoveryCodeHashes ?? [];
          if (!hashes.length) throw new AppError("errors.invalidRecoveryCode");
          const idx = await matchRecoveryCode(secondFactor, hashes);
          if (idx < 0) throw new AppError("errors.invalidRecoveryCode");

          const updated: VaultMeta = {
            ...latest,
            requireSecondFactorAtUnlock: true,
            recoveryCodeHashes: hashes.filter((_, i) => i !== idx),
            updatedAt: Date.now(),
          };
          await writeMeta(updated);
          await finishUnlock(updated, dataKey, totpSecret, dataKeyBytes);
          await flushCloudPush();
        });
      }

      const { dataKey, dataKeyBytes } = await assertMasterPassword(
        m,
        masterPassword,
      );
      const totpSecret = await decryptString(dataKey, m.totpSecret);
      const needSecondFactor = totpSecret.length > 0;
      let activeMeta = m;

      // The encrypted authenticator secret is authoritative. Heal stale legacy
      // or cloud-synced plaintext metadata before deciding whether TOTP is
      // required, so a false flag can never bypass the configured factor.
      if (m.requireSecondFactorAtUnlock !== needSecondFactor) {
        activeMeta = {
          ...m,
          requireSecondFactorAtUnlock: needSecondFactor,
          recoveryCodeHashes: needSecondFactor
            ? (m.recoveryCodeHashes ?? [])
            : [],
          updatedAt: Date.now(),
        };
        await writeMeta(activeMeta);
        setMeta(activeMeta);
      }

      if (!needSecondFactor) {
        await finishUnlock(activeMeta, dataKey, totpSecret, dataKeyBytes);
        return;
      }
      if (!secondFactor || mode !== "totp") {
        throw new AppError("errors.wrongTotp");
      }
      if (!verifyTotp(totpSecret, secondFactor)) {
        throw new AppError("errors.wrongTotp");
      }
      await finishUnlock(activeMeta, dataKey, totpSecret, dataKeyBytes);
    },
    [finishUnlock, flushCloudPush]
  );

  const recoverWithCode = useCallback(
    async (code: string, newMasterPassword: string) => {
      const m = await readMeta();
      if (!m) throw new AppError("errors.notInitialized");
      // Check the code first, so a typo is not reported as a weak password.
      const { dataKey, dataKeyBytes } = await dataKeyFromRecoveryCode(m, code);
      const issue = masterPasswordIssue(newMasterPassword);
      if (issue) {
        dataKeyBytes.fill(0);
        throw new AppError(issue);
      }
      const wrapped = await rewrapWithMasterPassword(newMasterPassword, dataKeyBytes);
      const updated: VaultMeta = { ...m, ...wrapped, updatedAt: Date.now() };
      const totpSecret = await decryptString(dataKey, m.totpSecret);
      await writeMeta(updated, dataKey);
      await finishUnlock(updated, dataKey, totpSecret, dataKeyBytes);
      await flushCloudPush();
    },
    [finishUnlock, flushCloudPush, readMeta, writeMeta],
  );

  const resetVault = useCallback(async () => {
    if (userId) {
      try {
        await deleteRemoteVaultBackup(userId);
      } catch (e) {
        console.error("Cloud vault delete failed", e);
      }
    }
    await clearActiveVault();
    clearSession(sessionRef);
    pendingSetupRef.current = null;
    setPendingSetupActive(false);
    setMeta(null);
    setEntries([]);
    setStatus("fresh");
  }, [userId]);

  const setAutoLockMinutes = useCallback(
    async (mins: number) => {
      if (!meta) return;
      const next: VaultMeta = {
        ...meta,
        autoLockMinutes: mins,
        updatedAt: Date.now(),
      };
      await writeMeta(next);
      setMeta(next);
      await flushCloudPush();
    },
    [meta, flushCloudPush]
  );

  const upsertEntry = useCallback(
    async (partial: Partial<DecryptedEntry> & { id?: string }) => {
      const session = sessionRef.current;
      if (!session) throw new AppError("errors.locked");
      const id = partial.id ?? newId();
      const existing = entries.find((e) => e.id === id);
      const isNew = !existing;
      if (
        isNew &&
        isSupabaseConfigured &&
        entitlementLoaded &&
        !hasUnlimitedEntries &&
        entries.length >= FREE_ENTRY_LIMIT
      ) {
        throw new AppError("errors.entryLimitReached");
      }
      const merged: DecryptedEntry = {
        id,
        categoryId: partial.categoryId ?? existing?.categoryId ?? "",
        site: partial.site ?? existing?.site ?? "",
        url: partial.url ?? existing?.url ?? "",
        username: partial.username ?? existing?.username ?? "",
        password: partial.password ?? existing?.password ?? "",
        notes: partial.notes ?? existing?.notes ?? "",
        memo: partial.memo ?? existing?.memo ?? "",
        updatedAt: Date.now(),
      };
      const secret: EntrySecret = {
        categoryId: merged.categoryId,
        site: merged.site,
        url: merged.url,
        username: merged.username,
        password: merged.password,
        notes: merged.notes,
        memo: merged.memo,
      };
      const persisted = await buildEncryptedEntryRow(
        session.key,
        merged.id,
        merged.updatedAt,
        secret
      );
      await putEntry(persisted);
      await runMetaWrite(async () => {
        const m = await readMeta();
        if (!m) return;
        const nextMeta: VaultMeta = { ...m, updatedAt: Date.now() };
        await writeMeta(nextMeta);
        setMeta(nextMeta);
      });
      setEntries((prev) => {
        const idx = prev.findIndex((e) => e.id === id);
        if (idx === -1) return [merged, ...prev];
        const copy = prev.slice();
        copy[idx] = merged;
        return copy;
      });
      lastActivityRef.current = Date.now();
      scheduleCloudPush();
    },
    [
      entries,
      scheduleCloudPush,
      hasUnlimitedEntries,
      entitlementLoaded,
      runMetaWrite,
    ]
  );

  const removeEntry = useCallback(async (id: string) => {
    await deleteEntry(id);
    await runMetaWrite(async () => {
      const m = await readMeta();
      if (!m) return;
      const nextMeta: VaultMeta = { ...m, updatedAt: Date.now() };
      await writeMeta(nextMeta);
      setMeta(nextMeta);
    });
    setEntries((prev) => prev.filter((e) => e.id !== id));
    lastActivityRef.current = Date.now();
    if (pushDebounceRef.current) {
      clearTimeout(pushDebounceRef.current);
      pushDebounceRef.current = null;
    }
    await flushCloudPush();
  }, [flushCloudPush, runMetaWrite]);

  const setCategories = useCallback(
    async (next: VaultCategory[]) => {
      await runMetaWrite(async () => {
        const m = await readMeta();
        if (!m) return;
        // Drop any residual categoriesEnc so plaintext `categories` is
        // re-encrypted. Keeping both would make encryptMetaCategories treat
        // the old ciphertext as authoritative and ignore this update.
        const { categoriesEnc: _drop, ...rest } = m;
        const updated: VaultMeta = {
          ...rest,
          categories: next,
          updatedAt: Date.now(),
        };
        await writeMeta(updated);
        setMeta(updated);
      });
      scheduleCloudPush();
    },
    [scheduleCloudPush, runMetaWrite]
  );

  const deleteCategory = useCallback(
    async (id: string) => {
      const session = sessionRef.current;
      if (!session) return;
      await runMetaWrite(async () => {
        const m = await readMeta();
        if (!m) return;
        const cats = m.categories ?? [];
        const { categoriesEnc: _drop, ...rest } = m;
        const updated: VaultMeta = {
          ...rest,
          categories: cats.filter((c) => c.id !== id),
          updatedAt: Date.now(),
        };
        await writeMeta(updated);
        setMeta(updated);
      });
      const raw = await listEntries();
      for (const e of raw) {
        const secret = await decryptEntry(session.key, e);
        if (secret.categoryId === id) {
          const row = await buildEncryptedEntryRow(
            session.key,
            e.id,
            Date.now(),
            { ...secret, categoryId: "" }
          );
          await putEntry(row);
        }
      }
      await loadEntries(session.key);
      lastActivityRef.current = Date.now();
      scheduleCloudPush();
    },
    [loadEntries, scheduleCloudPush, runMetaWrite]
  );

  const exportBackup = useCallback(async () => {
    // Use the encrypted-at-rest meta so exported backups never contain plaintext
    // category names.
    const { meta: m, entries: raw } = await readVaultSnapshot();
    if (!m) throw new AppError("errors.notInitialized");
    return buildVaultBackupJson(m, raw);
  }, []);

  const importBackup = useCallback(async (jsonText: string) => {
    const { meta, entries: parsedEntries } = parseVaultBackup(jsonText);
    if (isSupabaseConfigured) {
      const { loaded, licensed: lic, isAdmin: admin } = entitlementRef.current;
      const treatAsUnlicensed = loaded ? !(lic || admin) : true;
      if (treatAsUnlicensed && parsedEntries.length > FREE_ENTRY_LIMIT) {
        throw new AppError("errors.importExceedsEntryLimit");
      }
    }
    const metaNorm = { ...meta, cloudUserId: userId ?? meta.cloudUserId };
    await replaceVaultSnapshot(metaNorm, parsedEntries.map((e) =>
      isEncryptedEntry(e) ? { id: e.id, updatedAt: e.updatedAt, enc: e.enc } : e
    ));
    clearSession(sessionRef);
    pendingSetupRef.current = null;
    setPendingSetupActive(false);
    setMeta(metaNorm);
    if (meta.locale) {
      const L = normalizeLocale(meta.locale);
      setLocaleState(L);
      try {
        localStorage.setItem(LOCALE_STORAGE_KEY, L);
      } catch {
        /* ignore */
      }
    }
    setEntries([]);
    setStatus("locked");
    await flushCloudPush();
  }, [flushCloudPush, userId]);

  const exportSpreadsheet = useCallback(async () => {
    const session = sessionRef.current;
    if (!session) throw new AppError("errors.locked");
    const cats = meta?.categories ?? [];
    const nameById = new Map(cats.map((c) => [c.id, c.name]));
    const rows = entries.map((e) => ({
      category: e.categoryId ? (nameById.get(e.categoryId) ?? "") : "",
      site: e.site,
      username: e.username,
      password: e.password,
      url: e.url,
      memo: e.memo,
    }));
    return buildSpreadsheetCsv(rows);
  }, [entries, meta?.categories]);

  const importSpreadsheet = useCallback(
    async (csvText: string) => {
      const session = sessionRef.current;
      if (!session) throw new AppError("errors.locked");
      const rows = parseSpreadsheetCsv(csvText);
      if (isSupabaseConfigured) {
        const { loaded, licensed: lic, isAdmin: admin } = entitlementRef.current;
        const treatAsUnlicensed = loaded ? !(lic || admin) : true;
        if (treatAsUnlicensed && rows.length > FREE_ENTRY_LIMIT) {
          throw new AppError("errors.importExceedsEntryLimit");
        }
      }

      const byName = new Map<string, VaultCategory>();
      const nextCats: VaultCategory[] = [];
      const resolveCategoryId = (name: string): string => {
        const trimmed = name.trim();
        if (!trimmed) return "";
        const key = trimmed.toLowerCase();
        const found = byName.get(key);
        if (found) return found.id;
        const existing = (meta?.categories ?? []).find(
          (c) => c.name.trim().toLowerCase() === key,
        );
        const created: VaultCategory = existing ?? {
          id: newId(),
          name: trimmed,
        };
        byName.set(key, created);
        nextCats.push(created);
        return created.id;
      };

      const now = Date.now();
      const nextEntries: DecryptedEntry[] = [];
      for (const row of rows) {
        const id = newId();
        const secret: EntrySecret = {
          categoryId: resolveCategoryId(row.category),
          site: row.site,
          url: row.url,
          username: row.username,
          password: row.password,
          notes: "",
          memo: row.memo,
        };
        const persisted = await buildEncryptedEntryRow(
          session.key,
          id,
          now,
          secret,
        );
        nextEntries.push({
          id,
          ...secret,
          updatedAt: now,
        });
        await putEntry(persisted);
      }

      const oldIds = entries.map((e) => e.id);
      for (const id of oldIds) {
        if (!nextEntries.some((e) => e.id === id)) {
          await deleteEntry(id);
        }
      }

      await runMetaWrite(async () => {
        const m = await readMeta();
        if (!m) throw new AppError("errors.notInitialized");
        const { categoriesEnc: _drop, ...rest } = m;
        const updated: VaultMeta = {
          ...rest,
          categories: nextCats,
          updatedAt: Date.now(),
        };
        await writeMeta(updated);
        setMeta(updated);
      });
      setEntries(nextEntries);
      lastActivityRef.current = Date.now();
      scheduleCloudPush();
    },
    [entries, meta?.categories, scheduleCloudPush, runMetaWrite],
  );

  const atEntryLimit = useMemo(
    () =>
      isSupabaseConfigured &&
      entitlementLoaded &&
      !hasUnlimitedEntries &&
      entries.length >= FREE_ENTRY_LIMIT,
    [entitlementLoaded, hasUnlimitedEntries, entries.length],
  );

  const recoveryCodesRemaining = meta?.recoveryCodeHashes?.length ?? 0;

  const passkeyIdentityEmail = useMemo(
    () => userEmail?.trim() || null,
    [userEmail],
  );

  const passkeyWebAuthnLabelNeedsRefresh = useMemo(
    () => passkeysNeedWebAuthnLabelRefresh(meta?.passkeys, passkeyIdentityEmail),
    [meta?.passkeys, passkeyIdentityEmail],
  );

  const value = useMemo<VaultContextValue>(
    () => ({
      initializationError,
      status,
      meta,
      entries,
      autoLockMinutes: meta?.autoLockMinutes ?? 5,
      setup,
      registerPasskeyInSetup,
      addPasskey,
      removePasskey,
      completePasskeyPrf,
      passkeyWebAuthnLabelNeedsRefresh,
      passkeyIdentityEmail,
      beginBackupTotpEnrollment,
      confirmBackupTotpEnrollment,
      skipBackupTotpEnrollment,
      finalizeEnrollment,
      prepareSetupRecoveryCode,
      recoveryCodeAvailable: hasRecoveryKey(meta),
      revealRecoveryCode,
      regenerateRecoveryCode,
      recoverWithCode,
      changeMasterPassword,
      abortSetup,
      hasPendingSetup: pendingSetupActive,
      isPasskeySupported: isPasskeySupported(),
      unlockWithPasskey,
      unlock,
      lock,
      resetVault,
      setAutoLockMinutes,
      locale,
      setLocale,
      t,
      exportBackup,
      importBackup,
      exportSpreadsheet,
      importSpreadsheet,
      upsertEntry,
      removeEntry,
      touchActivity,
      categories: meta?.categories ?? [],
      setCategories,
      deleteCategory,
      licensed,
      isAdmin,
      licenseKey,
      entitlementLoaded,
      atEntryLimit,
      freeEntryLimit: FREE_ENTRY_LIMIT,
      refreshEntitlements,
      finalizePaidCheckout,
      syncCloudNow,
      syncVaultNow,
      cloudSync,
      backupTotpEnabled,
      recoveryCodesRemaining,
      beginBackupTotpSettings,
      confirmBackupTotpSettings,
      cancelBackupTotpSettings,
      regenerateRecoveryCodes,
    }),
    [
      initializationError,
      status,
      meta,
      entries,
      locale,
      licensed,
      isAdmin,
      licenseKey,
      entitlementLoaded,
      atEntryLimit,
      setup,
      registerPasskeyInSetup,
      addPasskey,
      removePasskey,
      completePasskeyPrf,
      passkeyWebAuthnLabelNeedsRefresh,
      passkeyIdentityEmail,
      beginBackupTotpEnrollment,
      confirmBackupTotpEnrollment,
      skipBackupTotpEnrollment,
      finalizeEnrollment,
      prepareSetupRecoveryCode,
      revealRecoveryCode,
      regenerateRecoveryCode,
      recoverWithCode,
      changeMasterPassword,
      abortSetup,
      unlockWithPasskey,
      unlock,
      lock,
      resetVault,
      setAutoLockMinutes,
      setLocale,
      t,
      exportBackup,
      importBackup,
      exportSpreadsheet,
      importSpreadsheet,
      upsertEntry,
      removeEntry,
      touchActivity,
      setCategories,
      deleteCategory,
      refreshEntitlements,
      finalizePaidCheckout,
      syncCloudNow,
      syncVaultNow,
      cloudSync,
      backupTotpEnabled,
      recoveryCodesRemaining,
      beginBackupTotpSettings,
      confirmBackupTotpSettings,
      cancelBackupTotpSettings,
      regenerateRecoveryCodes,
      pendingSetupActive,
    ]
  );

  return (
    <VaultContext.Provider value={value}>{children}</VaultContext.Provider>
  );
}

export function useVault(): VaultContextValue {
  const ctx = useContext(VaultContext);
  if (!ctx) throw new Error("useVault must be used within VaultProvider");
  return ctx;
}
