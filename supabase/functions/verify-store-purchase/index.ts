/**
 * Verifies iOS App Store / Google Play purchase and grants user_entitlements.
 * JWT required. Secrets: see docs/mobile.md
 * Optional dev: STORE_VERIFY_DEV_BYPASS=1 (never in production).
 */
import { createClient } from "npm:@supabase/supabase-js@2.49.8";
import { grantLicense } from "../_shared/grantEntitlement.ts";
import { verifyApplePurchase } from "../_shared/appleStoreVerify.ts";
import {
  acknowledgeGooglePurchase,
  verifyGooglePurchase,
} from "../_shared/googlePlayVerify.ts";

const cors: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

function getServiceRoleKey(): string | undefined {
  const raw = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (raw) {
    try {
      const keys = JSON.parse(raw) as Record<string, string>;
      for (const name of ["default", "service_role"]) {
        const v = keys[name];
        if (typeof v === "string" && v.length > 10) return v;
      }
      const first = Object.values(keys).find(
        (v) => typeof v === "string" && v.length > 10,
      );
      if (first) return first;
    } catch {
      /* fall through */
    }
  }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")?.trim();
}

type Body = {
  platform?: "ios" | "android";
  product_id?: string;
  /** Apple: signed transaction JWS or transaction id. Google: purchase token. */
  verification_data?: string;
  transaction_id?: string;
  restore?: boolean;
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: cors });
  }
  if (req.method !== "POST") {
    return json({ error: "method_not_allowed" }, 405);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")?.trim();
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")?.trim();
  const serviceKey = getServiceRoleKey();
  if (!supabaseUrl || !anonKey || !serviceKey) {
    return json({ error: "misconfigured" }, 500);
  }

  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return json({ error: "unauthorized" }, 401);
  }

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const {
    data: { user },
    error: userError,
  } = await userClient.auth.getUser();
  if (userError || !user) {
    return json({ error: "unauthorized" }, 401);
  }

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return json({ error: "invalid_json" }, 400);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return json({ error: "invalid_body" }, 400);
  }
  const platform = body.platform;
  if (platform !== "ios" && platform !== "android") {
    return json({ error: "invalid_platform" }, 400);
  }

  const productId = typeof body.product_id === "string" ? body.product_id.trim() : "";
  const verificationData = typeof body.verification_data === "string" ? body.verification_data.trim() : "";
  const transactionIdHint = typeof body.transaction_id === "string" ? body.transaction_id.trim() : "";
  const allowedProductId = Deno.env.get("STORE_PRO_PRODUCT_ID")?.trim() ||
    "com.skyface.mypasswordvault.pro_lifetime";
  if (productId !== allowedProductId) return json({ error: "invalid_product_id" }, 400);

  const devBypass =
    Deno.env.get("STORE_VERIFY_DEV_BYPASS") === "1" &&
    Deno.env.get("DENO_ENV") === "development";

  let verifiedTransactionId = transactionIdHint ?? "";
  let relatedTransactionIds: string[] = [];
  let amountCents: number | null = null;
  let purchaseCountry: string | null = null;
  let googleNeedsAck = false;

  if (devBypass && verificationData === "dev_ok") {
    verifiedTransactionId =
      transactionIdHint ||
      `dev_${platform}_${user.id.slice(0, 8)}_${Date.now()}`;
    amountCents = Number(Deno.env.get("STRIPE_LICENSE_AMOUNT_CENTS") ?? "1999");
  } else if (!verificationData) {
    return json({ error: "missing_verification_data" }, 400);
  } else if (platform === "ios") {
    const r = await verifyApplePurchase(verificationData, productId ?? "");
    if (!r.ok) {
      return json({ error: r.error ?? "verify_failed" }, 502);
    }
    verifiedTransactionId = r.transactionId;
    relatedTransactionIds = r.relatedTransactionIds;
    amountCents = r.amountCents;
  } else {
    const r = await verifyGooglePurchase(verificationData, productId ?? "");
    if (!r.ok) {
      return json({ error: r.error ?? "verify_failed" }, 502);
    }
    verifiedTransactionId = r.transactionId;
    if (r.uncharged) amountCents = 0;
    purchaseCountry = r.regionCode;
    googleNeedsAck = r.acknowledgementState !== 1;
  }

  if (!verifiedTransactionId) {
    return json({ error: "no_transaction_id" }, 400);
  }

  const admin = createClient(supabaseUrl, serviceKey);
  // Older rows may hold a restore-specific Apple transactionId instead of the original id.
  const purchaseIds = [...new Set([verifiedTransactionId, ...relatedTransactionIds])];
  const { data: owners, error: lookupError } = await admin
    .from("user_entitlements")
    .select("user_id, licensed, refunded_at, purchase_platform")
    .in("store_transaction_id", purchaseIds);

  if (lookupError) return json({ error: "db_error" }, 500);

  if (owners?.some((row) => row.user_id !== user.id)) {
    return json({ error: "transaction_owned_by_other_user" }, 409);
  }

  // Play can still report a refunded one-time purchase as purchased; the refund sweep's
  // record is authoritative until a reversed refund clears it.
  if (owners?.some((row) => row.refunded_at && row.purchase_platform === platform)) {
    return json({ error: "transaction_refunded" }, 409);
  }

  const existing = owners?.find((row) => row.user_id === user.id);
  if (existing?.licensed) {
    // Fulfill Play even on restore / already-licensed so unacked purchases are not refunded.
    if (platform === "android" && googleNeedsAck && verificationData) {
      const ack = await acknowledgeGooglePurchase(verificationData, productId);
      if (!ack.ok) {
        console.error("verify-store-purchase google ack (already licensed)", ack.error);
      }
    }
    return json({
      licensed: true,
      purchase_platform: platform,
      restore: Boolean(body.restore),
      already_licensed: true,
    });
  }

  const { error: grantError } = await grantLicense(admin, {
    userId: user.id,
    platform,
    accountEmail: user.email?.trim() ?? null,
    amountCents,
    currency: "usd",
    purchaseCountry,
    storeTransactionId: verifiedTransactionId,
    storeProductId: productId ?? null,
  });

  if (grantError) {
    console.error("verify-store-purchase grant failed", grantError);
    return json(
      { error: "db_error" },
      500,
    );
  }

  // Grant first, then acknowledge: a failed ack must not undo PRO, and Play refunds
  // unacknowledged purchases after ~3 days if we never reach this.
  if (platform === "android" && googleNeedsAck && verificationData) {
    const ack = await acknowledgeGooglePurchase(verificationData, productId);
    if (!ack.ok) {
      console.error("verify-store-purchase google ack after grant", ack.error);
    }
  }

  return json({
    licensed: true,
    purchase_platform: platform,
    restore: Boolean(body.restore),
  });
});
