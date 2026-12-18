/**
 * Merge two Auth accounts the same person owns (e.g. Apple Hide My Email + Gmail).
 *
 * Ownership proof: a short-lived ticket signed for the source account (caller of
 * "start"), then a fresh sign-in as the target account (caller of inspect/merge).
 *
 * Body:
 *  { action: "start", provider }               – caller = source; returns ticket
 *  { action: "inspect", ticket }               – caller = target; vault/PRO summary
 *  { action: "merge", ticket, keep? }          – caller = target; keep "source"|"target"
 *                                                required only when both have a vault
 */
import {
  adminClient,
  getAdminApiKey,
  userClient,
} from "../_shared/vaultContinuity.ts";

const cors: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const TICKET_TTL_MS = 10 * 60 * 1000;
const PRIVATE_RELAY = /@privaterelay\.appleid\.com$/i;

type Admin = ReturnType<typeof adminClient>;
type Side = "source" | "target";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

function b64url(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64url(s: string): Uint8Array {
  const pad = s.length % 4 === 0 ? "" : "=".repeat(4 - (s.length % 4));
  const raw = atob(s.replace(/-/g, "+").replace(/_/g, "/") + pad);
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

async function hmacKey(): Promise<CryptoKey> {
  const secret =
    Deno.env.get("ACCOUNT_MERGE_SECRET")?.trim() || getAdminApiKey() || "";
  if (secret.length < 16) throw new Error("merge_secret_missing");
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(`account-merge:${secret}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

type TicketPayload = { s: string; p: string; e: number };

async function signTicket(payload: TicketPayload): Promise<string> {
  const body = b64url(new TextEncoder().encode(JSON.stringify(payload)));
  const sig = await crypto.subtle.sign(
    "HMAC",
    await hmacKey(),
    new TextEncoder().encode(body),
  );
  return `${body}.${b64url(new Uint8Array(sig))}`;
}

async function readTicket(ticket: unknown): Promise<TicketPayload | null> {
  if (typeof ticket !== "string" || ticket.length > 1024) return null;
  const [body, sig] = ticket.split(".");
  if (!body || !sig) return null;
  try {
    const ok = await crypto.subtle.verify(
      "HMAC",
      await hmacKey(),
      fromB64url(sig),
      new TextEncoder().encode(body),
    );
    if (!ok) return null;
    const payload = JSON.parse(
      new TextDecoder().decode(fromB64url(body)),
    ) as TicketPayload;
    if (typeof payload.s !== "string" || payload.s.length < 10) return null;
    if (typeof payload.e !== "number" || payload.e < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

async function hasVault(admin: Admin, userId: string): Promise<boolean> {
  const { data } = await admin
    .from("user_vaults")
    .select("vault_backup")
    .eq("user_id", userId)
    .maybeSingle();
  const backup = data?.vault_backup;
  return typeof backup === "string" && backup.trim().length >= 10;
}

async function hasPro(admin: Admin, userId: string): Promise<boolean> {
  const { data } = await admin
    .from("user_entitlements")
    .select("licensed, complimentary_grant, refunded_at")
    .eq("user_id", userId)
    .maybeSingle();
  if (!data) return false;
  if (data.refunded_at) return false;
  return data.licensed === true || data.complimentary_grant === true;
}

function displayEmail(email: string | null | undefined): string | null {
  const e = (email ?? "").trim().toLowerCase();
  return e && e.includes("@") ? e : null;
}

/** Keep PRO when the discarded account owned the license and the kept one did not. */
async function transferEntitlement(
  admin: Admin,
  discardedId: string,
  keptId: string,
): Promise<void> {
  if (!(await hasPro(admin, discardedId))) return;
  if (await hasPro(admin, keptId)) return;
  const { error: delErr } = await admin
    .from("user_entitlements")
    .delete()
    .eq("user_id", keptId);
  if (delErr) throw new Error(`entitlement_clear_failed: ${delErr.message}`);
  const { error: moveErr } = await admin
    .from("user_entitlements")
    .update({ user_id: keptId })
    .eq("user_id", discardedId);
  if (moveErr) {
    await admin
      .from("user_entitlements")
      .upsert({ user_id: keptId }, { onConflict: "user_id" });
    throw new Error(`entitlement_move_failed: ${moveErr.message}`);
  }
}

async function scrubPublicRows(admin: Admin, userId: string): Promise<void> {
  await admin.from("user_vaults").delete().eq("user_id", userId);
  await admin.from("user_entitlements").delete().eq("user_id", userId);
  await admin.from("vault_continuity").delete().eq("user_id", userId);
  await admin.from("auth_passkeys").delete().eq("user_id", userId);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL")?.trim();
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")?.trim();
  const adminKey = getAdminApiKey();
  if (!supabaseUrl || !anonKey || !adminKey) {
    return json({ error: "server_misconfigured" }, 500);
  }

  const authz = req.headers.get("Authorization") ?? "";
  if (!authz.toLowerCase().startsWith("bearer ")) {
    return json({ error: "unauthorized" }, 401);
  }

  let body: { action?: string; ticket?: string; provider?: string; keep?: string };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return json({ error: "invalid_json" }, 400);
  }

  const { data: userData, error: userErr } = await userClient(
    supabaseUrl,
    anonKey,
    authz,
  ).auth.getUser();
  if (userErr || !userData.user) return json({ error: "unauthorized" }, 401);
  const caller = userData.user;
  const admin = adminClient(supabaseUrl, adminKey);

  if (body.action === "start") {
    const provider = body.provider === "apple" ? "apple" : "google";
    const expiresAt = Date.now() + TICKET_TTL_MS;
    const ticket = await signTicket({ s: caller.id, p: provider, e: expiresAt });
    return json({ ok: true, ticket, sourceUserId: caller.id, expiresAt });
  }

  if (body.action !== "inspect" && body.action !== "merge") {
    return json({ error: "unknown_action" }, 400);
  }

  const payload = await readTicket(body.ticket);
  if (!payload) return json({ error: "ticket_invalid" }, 400);
  const sourceId = payload.s;
  const targetId = caller.id;
  if (sourceId === targetId) return json({ error: "same_user" }, 409);

  const { data: sourcePack, error: srcErr } =
    await admin.auth.admin.getUserById(sourceId);
  if (srcErr || !sourcePack?.user) return json({ error: "source_missing" }, 404);
  const source = sourcePack.user;

  const [sourceHasVault, targetHasVault, sourcePro, targetPro] =
    await Promise.all([
      hasVault(admin, sourceId),
      hasVault(admin, targetId),
      hasPro(admin, sourceId),
      hasPro(admin, targetId),
    ]);
  const needsChoice = sourceHasVault && targetHasVault;
  const autoKeep: Side = !sourceHasVault && targetHasVault ? "target" : "source";

  if (body.action === "inspect") {
    return json({
      ok: true,
      sourceEmail: displayEmail(source.email),
      targetEmail: displayEmail(caller.email),
      sourceHasVault,
      targetHasVault,
      sourcePro,
      targetPro,
      needsChoice,
      autoKeep: needsChoice ? null : autoKeep,
    });
  }

  let keep: Side;
  if (needsChoice) {
    if (body.keep !== "source" && body.keep !== "target") {
      return json({ error: "choice_required" }, 409);
    }
    keep = body.keep;
  } else {
    keep = autoKeep;
  }

  const keptId = keep === "source" ? sourceId : targetId;
  const discardedId = keep === "source" ? targetId : sourceId;
  const targetEmail = displayEmail(caller.email);

  try {
    await transferEntitlement(admin, discardedId, keptId);
  } catch (e) {
    console.error("account-merge entitlement", e);
    return json({ error: "entitlement_failed" }, 500);
  }

  await scrubPublicRows(admin, discardedId);

  const { error: rpcErr } = await admin.rpc("admin_absorb_empty_auth_user", {
    p_empty_user_id: discardedId,
    p_canonical_user_id: keptId,
  });
  if (rpcErr) {
    console.error("account-merge absorb", rpcErr);
    return json({ error: "merge_failed", detail: rpcErr.message }, 500);
  }

  if (keep === "target") {
    return json({ ok: true, kept: "target" });
  }

  // The Google email was verified by Google during the target sign-in, so it can
  // replace an Apple relay (or empty) address as the display email.
  const sourceEmail = displayEmail(source.email);
  if (
    targetEmail &&
    !PRIVATE_RELAY.test(targetEmail) &&
    (!sourceEmail || PRIVATE_RELAY.test(sourceEmail))
  ) {
    const { error: emailErr } = await admin.auth.admin.updateUserById(sourceId, {
      email: targetEmail,
      email_confirm: true,
    });
    if (emailErr) console.warn("account-merge email", emailErr.message);
  }

  const { data: after } = await admin.auth.admin.getUserById(sourceId);
  const sessionEmail = displayEmail(after?.user?.email) ?? sourceEmail;
  if (!sessionEmail) return json({ error: "session_mint_failed" }, 500);

  const { data: linkData, error: linkErr } = await admin.auth.admin.generateLink({
    type: "magiclink",
    email: sessionEmail,
  });
  if (linkErr || !linkData?.properties?.hashed_token) {
    console.error("account-merge generateLink", linkErr);
    return json({ error: "session_mint_failed" }, 500);
  }

  return json({
    ok: true,
    kept: "source",
    tokenHash: linkData.properties.hashed_token,
  });
});
