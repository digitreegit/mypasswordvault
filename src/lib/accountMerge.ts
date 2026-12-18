import { getSupabase } from "./supabaseClient";

/**
 * Linking Google (or Apple) to the signed-in account fails with
 * `identity_already_exists` when that login already owns a separate account.
 * We then prove ownership of both accounts – a signed ticket from the current
 * account plus a fresh sign-in with the other login – and merge server-side.
 */

export type MergeProvider = "google" | "apple";
export type MergeSide = "source" | "target";

export type PendingMerge = {
  ticket: string;
  sourceUserId: string;
  provider: MergeProvider;
  expiresAt: number;
};

export type MergeInspect = {
  sourceEmail: string | null;
  targetEmail: string | null;
  sourceHasVault: boolean;
  targetHasVault: boolean;
  sourcePro: boolean;
  targetPro: boolean;
  needsChoice: boolean;
  autoKeep: MergeSide | null;
};

const PENDING_LINK_KEY = "mpv.pendingLinkProvider";
const CONFLICT_KEY = "mpv.linkConflict";
const MERGE_KEY = "mpv.accountMerge";
export const ACCOUNT_MERGE_CHANGED = "mpv:account-merge-changed";

function notify(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(ACCOUNT_MERGE_CHANGED));
}

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function markPendingLink(provider: MergeProvider): void {
  try {
    localStorage.setItem(PENDING_LINK_KEY, provider);
  } catch {
    /* storage unavailable */
  }
}

export function clearPendingLink(): void {
  try {
    localStorage.removeItem(PENDING_LINK_KEY);
  } catch {
    /* storage unavailable */
  }
}

function takePendingLink(): MergeProvider | null {
  try {
    const v = localStorage.getItem(PENDING_LINK_KEY);
    localStorage.removeItem(PENDING_LINK_KEY);
    return v === "google" || v === "apple" ? v : null;
  } catch {
    return null;
  }
}

function authErrorParams(url?: string): URLSearchParams | null {
  let search = "";
  let hash = "";
  try {
    if (url) {
      const parsed = new URL(url);
      search = parsed.search;
      hash = parsed.hash;
    } else if (typeof window !== "undefined") {
      search = window.location.search;
      hash = window.location.hash;
    }
  } catch {
    return null;
  }
  for (const raw of [search.replace(/^\?/, ""), hash.replace(/^#\/?/, "")]) {
    if (!raw) continue;
    const q = raw.includes("?") ? raw.slice(raw.indexOf("?") + 1) : raw;
    const params = new URLSearchParams(q);
    if (params.get("error") || params.get("error_code")) return params;
  }
  return null;
}

/**
 * Call when an OAuth return has no `code`. Returns true when it was a
 * "login already belongs to another account" link failure (now recorded).
 */
export function captureLinkConflictFromUrl(url?: string): boolean {
  const params = authErrorParams(url);
  if (!params) return false;
  const code = params.get("error_code") ?? "";
  const desc = params.get("error_description") ?? "";
  const isConflict =
    code === "identity_already_exists" ||
    /already (linked|exists)/i.test(desc);
  const provider = takePendingLink();
  if (!url && typeof window !== "undefined") {
    window.history.replaceState(null, "", window.location.pathname || "/");
  }
  if (!isConflict) return false;
  try {
    localStorage.setItem(
      CONFLICT_KEY,
      JSON.stringify({ provider: provider ?? "google", at: Date.now() }),
    );
  } catch {
    /* storage unavailable */
  }
  notify();
  return true;
}

export function readLinkConflict(): { provider: MergeProvider } | null {
  const v = readJson<{ provider: MergeProvider; at: number }>(CONFLICT_KEY);
  if (!v || Date.now() - v.at > 30 * 60 * 1000) return null;
  return { provider: v.provider === "apple" ? "apple" : "google" };
}

export function clearLinkConflict(): void {
  try {
    localStorage.removeItem(CONFLICT_KEY);
  } catch {
    /* storage unavailable */
  }
  notify();
}

export function readPendingMerge(): PendingMerge | null {
  const v = readJson<PendingMerge>(MERGE_KEY);
  if (!v?.ticket || !v.sourceUserId) return null;
  if (v.expiresAt < Date.now()) {
    clearPendingMerge();
    return null;
  }
  return v;
}

export function clearPendingMerge(): void {
  try {
    localStorage.removeItem(MERGE_KEY);
  } catch {
    /* storage unavailable */
  }
  notify();
}

async function invokeMerge<T>(body: Record<string, unknown>): Promise<T> {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Supabase not configured");
  const { data, error } = await supabase.functions.invoke("account-merge", {
    body,
  });
  if (error) {
    const ctx = (error as { context?: Response }).context;
    if (ctx && typeof ctx.json === "function") {
      const payload = (await ctx.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (payload?.error) throw new Error(payload.error);
    }
    throw error;
  }
  const payload = data as { error?: string } | null;
  if (payload?.error) throw new Error(payload.error);
  return data as T;
}

/** Signed in as the source account: get a ticket, then the caller signs in with `provider`. */
export async function startAccountMerge(provider: MergeProvider): Promise<void> {
  const res = await invokeMerge<{
    ticket: string;
    sourceUserId: string;
    expiresAt: number;
  }>({ action: "start", provider });
  const pending: PendingMerge = {
    ticket: res.ticket,
    sourceUserId: res.sourceUserId,
    provider,
    expiresAt: res.expiresAt,
  };
  localStorage.setItem(MERGE_KEY, JSON.stringify(pending));
  try {
    localStorage.removeItem(CONFLICT_KEY);
  } catch {
    /* storage unavailable */
  }
  notify();
}

export function inspectAccountMerge(ticket: string): Promise<MergeInspect> {
  return invokeMerge<MergeInspect>({ action: "inspect", ticket });
}

/** Signed in as the target account. Leaves the session on whichever account was kept. */
export async function completeAccountMerge(
  ticket: string,
  keep?: MergeSide,
): Promise<MergeSide> {
  const res = await invokeMerge<{ kept: MergeSide; tokenHash?: string }>({
    action: "merge",
    ticket,
    ...(keep ? { keep } : {}),
  });
  const supabase = getSupabase();
  if (!supabase) throw new Error("Supabase not configured");
  if (res.kept === "source") {
    if (!res.tokenHash) throw new Error("session_mint_failed");
    const { error } = await supabase.auth.verifyOtp({
      token_hash: res.tokenHash,
      type: "email",
    });
    if (error) throw error;
  } else {
    const { error } = await supabase.auth.refreshSession();
    if (error) throw error;
  }
  return res.kept;
}
