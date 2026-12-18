import type { User, UserIdentity } from "@supabase/supabase-js";
import {
  getAuthLastMethod,
  getAuthLastMethodForEmail,
  isAuthLastMethod,
  type AuthLastMethod,
} from "./authLastUsed";

export type UserSignInMethod = "google" | "apple" | "email" | "unknown";
export type PrimaryIdentityProvider = "google" | "apple" | "email";

type OAuthProvider = "google" | "apple";

export function isApplePrivateRelayEmail(email: string | null | undefined): boolean {
  return /@privaterelay\.appleid\.com$/i.test((email ?? "").trim());
}

function identityEmail(identity: UserIdentity | undefined): string {
  const raw = identity?.identity_data?.email;
  return typeof raw === "string" ? raw.trim() : "";
}

/**
 * Resolve the exact single `identity.id` currently marked Primary.
 * Guaranteed to match at most one identity even when multiple identities share
 * the same provider (e.g. two linked Google accounts).
 * - Single identity: automatically Primary.
 * - Multiple identities: respects user_metadata.primary_identity_id first,
 *   then legacy user_metadata.primary_identity_provider, then user.email /
 *   first non-Apple-Private-Relay identity.
 */
export function resolvePrimaryIdentityId(
  user: User | null | undefined,
): string | null {
  if (!user) return null;
  const identities = (user.identities ?? []).filter(
    (i): i is UserIdentity & { provider: PrimaryIdentityProvider } =>
      i.provider === "google" || i.provider === "apple" || i.provider === "email",
  );
  if (identities.length === 0) return null;
  if (identities.length === 1) return identities[0].id;

  const storedId = user.user_metadata?.primary_identity_id;
  if (typeof storedId === "string" && storedId.length > 0) {
    const exactId = identities.find((i) => i.id === storedId);
    if (exactId) return exactId.id;
  }

  const authEmail = (user.email ?? "").trim().toLowerCase();
  const pickBest = (
    pool: Array<UserIdentity & { provider: PrimaryIdentityProvider }>,
  ): string => {
    if (authEmail && !isApplePrivateRelayEmail(authEmail)) {
      const exactEmail = pool.find(
        (i) => identityEmail(i).toLowerCase() === authEmail,
      );
      if (exactEmail) return exactEmail.id;
    }
    const nonRelay = pool.find(
      (i) => !isApplePrivateRelayEmail(identityEmail(i)),
    );
    if (nonRelay) return nonRelay.id;
    return pool[0].id;
  };

  const storedProvider = user.user_metadata?.primary_identity_provider;
  if (
    storedProvider === "google" ||
    storedProvider === "apple" ||
    storedProvider === "email"
  ) {
    const byProvider = identities.filter((i) => i.provider === storedProvider);
    if (byProvider.length > 0) return pickBest(byProvider);
  }

  return pickBest(identities);
}

/**
 * Resolve which provider is currently marked Primary.
 * Derived from `resolvePrimaryIdentityId` so it stays 100% consistent.
 */
export function resolvePrimaryIdentityProvider(
  user: User | null | undefined,
): PrimaryIdentityProvider | null {
  if (!user) return null;
  const primaryId = resolvePrimaryIdentityId(user);
  if (!primaryId) return null;
  const match = (user.identities ?? []).find((i) => i.id === primaryId);
  if (
    match &&
    (match.provider === "google" ||
      match.provider === "apple" ||
      match.provider === "email")
  ) {
    return match.provider;
  }
  return null;
}

/** Primary display email resolved from the active Primary sign-in method. */
export function getPrimaryAccountEmail(user: User | null | undefined): string {
  if (!user) return "";
  const primaryId = resolvePrimaryIdentityId(user);
  if (primaryId) {
    const match = (user.identities ?? []).find((i) => i.id === primaryId);
    const email = identityEmail(match);
    if (email) return email;
  }
  return (user.email ?? "").trim();
}

/** Last-used method from local storage (same sources as the sign-in screen badge). */
export function resolveStoredSignInMethod(user: User): AuthLastMethod | null {
  const lastByEmail = user.email
    ? getAuthLastMethodForEmail(user.email)
    : null;
  const lastGlobal = getAuthLastMethod();
  const lastByUser = getAuthLastMethod(user.id);
  // Email map + global key update on every login; per-user map can lag after linking.
  return lastByEmail ?? lastGlobal ?? lastByUser;
}

function identitySignedInAt(identity?: UserIdentity): number {
  if (!identity?.last_sign_in_at) return -1;
  const ms = Date.parse(identity.last_sign_in_at);
  return Number.isFinite(ms) ? ms : -1;
}

function preferredOAuthWhenLinked(
  google?: UserIdentity,
  apple?: UserIdentity
): OAuthProvider | null {
  const gAt = identitySignedInAt(google);
  const aAt = identitySignedInAt(apple);
  if (gAt < 0 && aAt < 0) return null;
  return gAt >= aAt ? "google" : "apple";
}

function preferredProviderWhenBothLinked(
  google?: UserIdentity,
  apple?: UserIdentity,
  email?: UserIdentity
): UserSignInMethod | null {
  const oauth = preferredOAuthWhenLinked(google, apple);
  const eAt = identitySignedInAt(email);
  if (!oauth) {
    return eAt >= 0 ? "email" : null;
  }
  const oAt = oauth === "google" ? identitySignedInAt(google) : identitySignedInAt(apple);
  return oAt >= eAt ? oauth : "email";
}

/** True when the account can sign in with email + password (not OAuth-only). */
export function userSupportsEmailPassword(user: User): boolean {
  if (resolveStoredSignInMethod(user) === "email") return true;

  const hasEmailIdentity =
    user.identities?.some((i) => i.provider === "email") ?? false;
  if (hasEmailIdentity) return true;

  const providers = user.app_metadata?.providers;
  if (Array.isArray(providers) && providers.includes("email")) return true;

  return user.app_metadata?.provider === "email";
}

export function signInMethodFromUser(
  user: User,
  lastUsed?: UserSignInMethod | null
): UserSignInMethod {
  const identities = user.identities ?? [];
  const googleIdentity = identities.find((i) => i.provider === "google");
  const appleIdentity = identities.find((i) => i.provider === "apple");
  const emailIdentity = identities.find((i) => i.provider === "email");
  const hasGoogle = Boolean(googleIdentity);
  const hasApple = Boolean(appleIdentity);
  const hasEmail = Boolean(emailIdentity);

  if (lastUsed === "google" || lastUsed === "apple" || lastUsed === "email") {
    return lastUsed;
  }

  if (hasEmail && !hasGoogle && !hasApple) return "email";
  if (hasGoogle && !hasApple && !hasEmail) return "google";
  if (hasApple && !hasGoogle && !hasEmail) return "apple";

  const preferred = preferredProviderWhenBothLinked(
    googleIdentity,
    appleIdentity,
    emailIdentity
  );
  if (preferred) return preferred;

  const providers = user.app_metadata?.providers;
  if (Array.isArray(providers)) {
    const oauthOnly = providers.filter((p) => p === "google" || p === "apple");
    if (oauthOnly.length === 1 && !providers.includes("email")) {
      return oauthOnly[0] as OAuthProvider;
    }
    if (providers.includes("email") && !providers.includes("google") && !providers.includes("apple")) {
      return "email";
    }
  }

  const primary = user.app_metadata?.provider;
  if (primary === "google" || primary === "apple" || primary === "email") {
    return primary;
  }

  if (!userSupportsEmailPassword(user)) {
    const oauth = preferredOAuthWhenLinked(googleIdentity, appleIdentity);
    if (oauth) return oauth;
    if (hasApple) return "apple";
    if (hasGoogle) return "google";
  }
  if (userSupportsEmailPassword(user)) return "email";
  if (hasApple) return "apple";
  if (hasGoogle) return "google";
  return "unknown";
}

export function getUserSignInMethod(user: User): UserSignInMethod {
  const stored = resolveStoredSignInMethod(user);
  if (stored) return stored;
  return signInMethodFromUser(user, null);
}
