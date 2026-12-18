import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type {
  AuthChangeEvent,
  Session,
  User,
  UserIdentity,
} from "@supabase/supabase-js";
import { getSupabase, isSupabaseConfigured } from "./supabaseClient";
import { getNativePlatform, getOAuthRedirectUrl, NATIVE_AUTH_REDIRECT } from "./platform";
import {
  isNativeApp,
  signInWithAppleNative,
  signInWithGoogleNative,
} from "./nativeAuth";
import { App } from "@capacitor/app";
import { Browser } from "@capacitor/browser";
import {
  AuthEmailTakenError,
  isAuthEmailTakenError,
  isDuplicateSignUpResponse,
} from "./authErrors";
import {
  clearAuthLastEmail,
  clearPendingAuthMethod,
  clearSignInAttempt,
  markSignInAttempt,
} from "./authLastUsed";
import {
  clearPasswordRecoveryPending,
  isPasswordRecoveryPending,
  setPasswordRecoveryPending,
} from "./passwordRecoveryPending";
import {
  clearAllLocalAppData,
  requestAccountDeletion,
} from "./accountDeletion";
import { stripAuthParamsFromUrl } from "./supabaseAuthRedirect";
import { markPendingLink } from "./accountMerge";
import { finalizeSignIn } from "./signInRecord";
import { recordSignupPlatform } from "./recordSignupPlatform";
import {
  getPrimaryAccountEmail,
  getUserSignInMethod,
  resolvePrimaryIdentityId,
  resolvePrimaryIdentityProvider,
  userSupportsEmailPassword,
  type PrimaryIdentityProvider,
} from "./signInMethod";

export {
  getPrimaryAccountEmail,
  getUserSignInMethod,
  resolvePrimaryIdentityId,
  resolvePrimaryIdentityProvider,
  userSupportsEmailPassword,
  type PrimaryIdentityProvider,
};

export type LinkableOAuthProvider = "google" | "apple";

interface AuthContextValue {
  configured: boolean;
  loading: boolean;
  passwordRecoveryPending: boolean;
  session: Session | null;
  user: User | null;
  signInWithGoogle: () => Promise<void>;
  signInWithApple: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  updateEmail: (email: string) => Promise<void>;
  /** Set the account's primary email (any provider). Absorbs an empty duplicate if needed. */
  setPrimaryEmail: (
    email: string,
    password?: string,
    opts?: {
      preservePrimaryIdentity?: {
        id: string;
        provider: PrimaryIdentityProvider;
      };
    },
  ) => Promise<"updated" | "claimed">;
  setPrimaryIdentity: (identity: {
    id: string;
    provider: PrimaryIdentityProvider;
  }) => Promise<void>;
  cancelPendingEmailChange: () => Promise<void>;
  linkOAuthIdentity: (provider: LinkableOAuthProvider) => Promise<void>;
  unlinkIdentity: (identity: UserIdentity) => Promise<void>;
  refreshUser: () => Promise<User | null>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function resolveSessionAfterPasswordSignIn(
  sessionFromResponse: Session | null
): Promise<Session | null> {
  if (sessionFromResponse) return sessionFromResponse;
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session ?? null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [session, setSession] = useState<Session | null>(null);
  const [passwordRecoveryPending, setPasswordRecoveryPendingState] = useState(
    () => isPasswordRecoveryPending()
  );

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) {
      setLoading(false);
      setSession(null);
      return;
    }

    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        setSession(data.session ?? null);
        if (data.session?.user?.id) {
          void recordSignupPlatform(data.session.user.id);
        }
        setLoading(false);
      })
      .catch((e) => {
        console.error("getSession failed", e);
        if (!mounted) return;
        setSession(null);
        setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event: AuthChangeEvent, next) => {
      if (event === "PASSWORD_RECOVERY") {
        setPasswordRecoveryPending();
        setPasswordRecoveryPendingState(true);
      }
      // Keep the last good session on transient nulls (e.g. iOS passkey / Face ID
      // UI can briefly interrupt storage reads). Only clear on explicit sign-out.
      if (event === "SIGNED_OUT") {
        setSession(null);
        return;
      }
      if (next) {
        setSession(next);
        if (next.user?.id && (event === "SIGNED_IN" || event === "INITIAL_SESSION")) {
          void recordSignupPlatform(next.user.id);
        }
      }
    });

    let lastResumeSyncAt = 0;
    const syncUserOnResume = async () => {
      const now = Date.now();
      if (now - lastResumeSyncAt < 1000) return;
      lastResumeSyncAt = now;
      try {
        const { data: current } = await supabase.auth.getSession();
        const cached = current.session;
        if (!cached) return;
        const { data: server, error } = await supabase.auth.getUser();
        if (error || !server.user || !mounted) return;
        const sig = (u: User) =>
          (u.identities ?? [])
            .map((i) => `${i.id}:${i.provider}:${String(i.identity_data?.email ?? "")}`)
            .sort()
            .join("|");
        const changed =
          server.user.email !== cached.user.email ||
          server.user.new_email !== cached.user.new_email ||
          server.user.user_metadata?.primary_identity_id !==
            cached.user.user_metadata?.primary_identity_id ||
          server.user.user_metadata?.primary_identity_provider !==
            cached.user.user_metadata?.primary_identity_provider ||
          sig(server.user) !== sig(cached.user);
        if (changed) {
          const { data: refreshed } = await supabase.auth.refreshSession();
          if (!mounted) return;
          if (refreshed.session) {
            setSession(refreshed.session);
          } else {
            setSession((prev) => (prev ? { ...prev, user: server.user } : prev));
          }
        }
      } catch {
        /* best effort on resume */
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void syncUserOnResume();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    let appStateHandle: { remove: () => Promise<void> } | null = null;
    if (isNativeApp()) {
      void App.addListener("appStateChange", ({ isActive }) => {
        if (isActive) void syncUserOnResume();
      }).then((h) => {
        if (!mounted) {
          void h.remove();
        } else {
          appStateHandle = h;
        }
      });
    }

    return () => {
      mounted = false;
      subscription.unsubscribe();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (appStateHandle) void appStateHandle.remove();
    };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    markSignInAttempt("google");
    if (isNativeApp()) {
      await signInWithGoogleNative();
      return;
    }
    const supabase = getSupabase();
    if (!supabase) throw new Error("Supabase not configured");
    const redirectTo = getOAuthRedirectUrl();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo,
        queryParams: { prompt: "select_account" },
      },
    });
    if (error) {
      clearSignInAttempt();
      throw error;
    }
  }, []);

  const signInWithApple = useCallback(async () => {
    if (getNativePlatform() !== "ios") {
      throw new Error("Sign in with Apple is only available on iOS");
    }
    markSignInAttempt("apple");
    try {
      await signInWithAppleNative();
    } catch (e) {
      clearSignInAttempt();
      throw e;
    }
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    const trimmed = email.trim();
    markSignInAttempt("email");
    const supabase = getSupabase();
    if (!supabase) throw new Error("Supabase not configured");
    const { data, error } = await supabase.auth.signInWithPassword({
      email: trimmed,
      password,
    });
    if (error) {
      clearSignInAttempt();
      throw error;
    }
    const session = await resolveSessionAfterPasswordSignIn(data.session);
    if (session) {
      finalizeSignIn(session, "email", "SIGNED_IN", trimmed);
    }
  }, []);

  const signUpWithEmail = useCallback(async (email: string, password: string) => {
    const trimmed = email.trim();
    markSignInAttempt("email");
    const supabase = getSupabase();
    if (!supabase) throw new Error("Supabase not configured");
    const { data, error } = await supabase.auth.signUp({
      email: trimmed,
      password,
      options: { emailRedirectTo: getOAuthRedirectUrl() },
    });
    if (error) {
      clearSignInAttempt();
      if (isAuthEmailTakenError(error)) throw new AuthEmailTakenError();
      throw error;
    }
    if (isDuplicateSignUpResponse(data)) {
      clearSignInAttempt();
      throw new AuthEmailTakenError();
    }
    const session = await resolveSessionAfterPasswordSignIn(data.session);
    if (session) {
      finalizeSignIn(session, "email", "SIGNED_IN", trimmed);
    } else {
      clearSignInAttempt();
    }
  }, []);

  const updateEmail = useCallback(async (email: string) => {
    const supabase = getSupabase();
    if (!supabase) throw new Error("Supabase not configured");
    const trimmed = email.trim();
    if (!trimmed) throw new Error("Email required");
    const { error } = await supabase.auth.updateUser(
      { email: trimmed },
      { emailRedirectTo: getOAuthRedirectUrl() },
    );
    if (error) throw error;
  }, []);

  const refreshUser = useCallback(async (): Promise<User | null> => {
    const supabase = getSupabase();
    if (!supabase) return null;
    // refreshSession mints a new JWT with the latest email/identities and updates
    // cached storage (unlike getUser(), which leaves getSession().user stale).
    const { data: refreshed, error: refreshErr } =
      await supabase.auth.refreshSession();
    if (!refreshErr && refreshed.session) {
      setSession(refreshed.session);
      return refreshed.session.user ?? null;
    }
    const { data, error } = await supabase.auth.getUser();
    if (error) throw error;
    if (data.user) {
      setSession((prev) => (prev ? { ...prev, user: data.user } : prev));
    }
    return data.user ?? null;
  }, []);

  const setPrimaryIdentity = useCallback(
    async (identity: { id: string; provider: PrimaryIdentityProvider }) => {
      const supabase = getSupabase();
      if (!supabase) throw new Error("Supabase not configured");
      const { error } = await supabase.auth.updateUser({
        data: {
          primary_identity_id: identity.id,
          primary_identity_provider: identity.provider,
        },
      });
      if (error) throw error;
      await refreshUser();
    },
    [refreshUser],
  );

  const cancelPendingEmailChange = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) throw new Error("Supabase not configured");
    const { error } = await supabase.rpc("cancel_pending_email_change");
    if (error) throw error;
    const { data: refreshed } = await supabase.auth.refreshSession();
    if (refreshed.session) {
      setSession(refreshed.session);
    } else {
      await refreshUser();
    }
  }, [refreshUser]);

  const setPrimaryEmail = useCallback(
    async (
      email: string,
      password?: string,
      opts?: {
        preservePrimaryIdentity?: {
          id: string;
          provider: PrimaryIdentityProvider;
        };
      },
    ): Promise<"updated" | "claimed"> => {
      const supabase = getSupabase();
      if (!supabase) throw new Error("Supabase not configured");
      const trimmed = email.trim().toLowerCase();
      if (!trimmed || !trimmed.includes("@")) throw new Error("Email required");

      const dataPatch = opts?.preservePrimaryIdentity
        ? {
            data: {
              primary_identity_id: opts.preservePrimaryIdentity.id,
              primary_identity_provider: opts.preservePrimaryIdentity.provider,
            },
          }
        : {};
      const emailRedirectTo = getOAuthRedirectUrl();
      const { error } = await supabase.auth.updateUser(
        {
          email: trimmed,
          ...(password && password.length >= 6 ? { password } : {}),
          ...dataPatch,
        },
        { emailRedirectTo },
      );
      if (!error) {
        await refreshUser();
        return "updated";
      }

      const msg = (error.message ?? "").toLowerCase();
      const conflict =
        /already|registered|exists|taken|duplicate/i.test(msg) ||
        error.status === 422 ||
        error.status === 409;
      if (!conflict) throw error;

      // Refresh first: if the user already confirmed this email in Mail/Safari
      // before our local session refreshed, avoid invoking claim-auth-identity
      // against our own user (which would return cannot_claim_self).
      const freshUser = await refreshUser().catch(() => null);
      if (freshUser?.email?.trim().toLowerCase() === trimmed) {
        if (password && password.length >= 6) {
          const { error: pwErr } = await supabase.auth.updateUser({
            password,
            ...dataPatch,
          });
          if (pwErr && !/different from the old password/i.test(pwErr.message ?? "")) {
            throw pwErr;
          }
          await refreshUser();
        } else if (opts?.preservePrimaryIdentity) {
          await supabase.auth.updateUser(dataPatch).catch(() => {});
          await refreshUser();
        }
        return "updated";
      }

      const { data, error: claimErr } = await supabase.functions.invoke(
        "claim-auth-identity",
        {
          body: {
            provider: "email",
            email: trimmed,
            ...(password && password.length >= 6 ? { password } : {}),
          },
        },
      );
      let payload = data as { error?: string; message?: string } | null;
      if (claimErr) {
        const ctx = (claimErr as { context?: Response }).context;
        payload =
          ctx && typeof ctx.json === "function"
            ? ((await ctx.json().catch(() => null)) as typeof payload)
            : null;
        if (!payload?.error) throw claimErr;
      }
      if (payload?.error === "cannot_claim_self") {
        await refreshUser();
        return "updated";
      }
      if (payload?.error === "other_account_has_data") {
        throw new Error("other_account_has_data");
      }
      if (payload?.error && payload.error !== "ok") {
        throw new Error(payload.message ?? payload.error);
      }
      const { error: retryErr } = await supabase.auth.updateUser(
        {
          email: trimmed,
          ...(password && password.length >= 6 ? { password } : {}),
          ...dataPatch,
        },
        { emailRedirectTo },
      );
      if (retryErr) throw retryErr;
      await refreshUser();
      return "claimed";
    },
    [refreshUser],
  );

  const linkOAuthIdentity = useCallback(
    async (provider: LinkableOAuthProvider) => {
      const supabase = getSupabase();
      if (!supabase) throw new Error("Supabase not configured");
      if (provider === "apple" && getNativePlatform() !== "ios") {
        // Sign in with Apple is only offered on iOS; keep linking consistent on web and Android.
        throw new Error("Sign in with Apple is only available on iOS");
      }
      markPendingLink(provider);

      if (isNativeApp()) {
        const { data, error } = await supabase.auth.linkIdentity({
          provider,
          options: {
            redirectTo: NATIVE_AUTH_REDIRECT,
            skipBrowserRedirect: true,
            ...(provider === "google"
              ? { queryParams: { prompt: "select_account" } }
              : { scopes: "name email" }),
          },
        });
        if (error) throw error;
        if (!data?.url) throw new Error("No OAuth URL returned");
        await Browser.open({ url: data.url });
        return;
      }

      const { error } = await supabase.auth.linkIdentity({
        provider,
        options: {
          redirectTo: getOAuthRedirectUrl(),
          ...(provider === "google"
            ? { queryParams: { prompt: "select_account" } }
            : {}),
        },
      });
      if (error) throw error;
    },
    [],
  );

  const unlinkIdentity = useCallback(async (identity: UserIdentity) => {
    const supabase = getSupabase();
    if (!supabase) throw new Error("Supabase not configured");
    const identities = session?.user?.identities ?? [];
    if (identities.length < 2) {
      throw new Error("Cannot unlink the last sign-in method");
    }
    const { error } = await supabase.auth.unlinkIdentity(identity);
    if (error) throw error;
    await refreshUser();
  }, [session, refreshUser]);

  const updatePassword = useCallback(async (password: string) => {
    const supabase = getSupabase();
    if (!supabase) throw new Error("Supabase not configured");
    const { data: sessionData, error: sessionErr } = await supabase.auth.getSession();
    if (sessionErr || !sessionData.session) {
      throw new Error("Auth session missing!");
    }
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
    clearPasswordRecoveryPending();
    setPasswordRecoveryPendingState(false);
    const { data: after } = await supabase.auth.getSession();
    const session = after.session ?? sessionData.session;
    finalizeSignIn(session, "email", "PASSWORD_RECOVERY", session.user.email);
    stripAuthParamsFromUrl();
  }, []);

  const signOut = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) return;
    clearSignInAttempt();
    clearPendingAuthMethod();
    clearAuthLastEmail();
    clearPasswordRecoveryPending();
    setPasswordRecoveryPendingState(false);
    stripAuthParamsFromUrl();
    // Local scope: signing out here must not revoke the user's sessions on other devices.
    await supabase.auth.signOut({ scope: "local" });
  }, []);

  const deleteAccount = useCallback(async () => {
    await requestAccountDeletion();
    await clearAllLocalAppData();
    clearSignInAttempt();
    clearPendingAuthMethod();
    clearPasswordRecoveryPending();
    setPasswordRecoveryPendingState(false);
    stripAuthParamsFromUrl();
    const supabase = getSupabase();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      configured: isSupabaseConfigured,
      loading,
      passwordRecoveryPending,
      session,
      user: session?.user ?? null,
      signInWithGoogle,
      signInWithApple,
      signInWithEmail,
      signUpWithEmail,
      updateEmail,
      setPrimaryEmail,
      setPrimaryIdentity,
      cancelPendingEmailChange,
      linkOAuthIdentity,
      unlinkIdentity,
      refreshUser,
      updatePassword,
      signOut,
      deleteAccount,
    }),
    [
      loading,
      passwordRecoveryPending,
      session,
      signInWithGoogle,
      signInWithApple,
      signInWithEmail,
      signUpWithEmail,
      updateEmail,
      setPrimaryEmail,
      setPrimaryIdentity,
      cancelPendingEmailChange,
      linkOAuthIdentity,
      unlinkIdentity,
      refreshUser,
      updatePassword,
      signOut,
      deleteAccount,
    ]
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
