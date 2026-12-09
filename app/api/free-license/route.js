/* POST /api/free-license — mint ONE personal license key per free
   download. A free buyer (100%-off campaign, personal free offer,
   or free promo code) enters their email on the checkout page and
   gets their own key on screen at once — no order, no waiting, no
   email needed (Resend can only mail Shamim's own address).

   SECURITY — the key is minted server-side with the Firebase Admin
   SDK (service account, env var FIREBASE_SERVICE_ACCOUNT). The
   Firestore rules keep license creation admin-only: opening it to
   the public would let anyone forge valid keys with direct REST
   calls. This route is the only public minting path, and it is
   gated: it mints ONLY when a free offer is actually live for this
   buyer right now, verified server-side from Firestore — the client
   never decides. Rate limit: 10 requests / minute per IP, same as
   /api/license. Errors are always {ok:false, error:'<code>'} JSON —
   never a stack trace.

   Flow (see mintFreeLicenseForEmail in lib/free-license.js):
   gate FIRST — before any lookup of the email's licenses — then
   transactional dedupe (FREE-source keys only; a paid key for the
   same email is never returned) + mint. A revoked-only email gets
   403 `revoked` (minting fresh would undo Shamim's revoke).
   Without the service account configured the route answers 503
   `not-configured` and the checkout still lets the download
   through with a "key follows" notice.

   CORS is wide open (Access-Control-Allow-Origin: *) like
   /api/license, for consistency. */

import { getAdminDb } from "../../../lib/firebase-admin";
import {
  cleanFreeEmail,
  cleanProductSlug,
  mintFreeLicenseForEmail,
} from "../../../lib/free-license";
import { normalisePromoCode } from "../../../lib/products";

export const runtime = "nodejs";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function respond(body, status = 200) {
  return Response.json(body, { status, headers: CORS });
}

/* Tiny in-memory rate limit: 10 requests / minute per IP. */
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const rec = hits.get(ip) || { count: 0, resetAt: now + 60_000 };
  if (now > rec.resetAt) {
    hits.set(ip, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  rec.count += 1;
  hits.set(ip, rec);
  return rec.count > 10;
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

export async function POST(req) {
  let body = null;
  try {
    body = await req.json();
  } catch {
    return respond({ ok: false, error: "bad-request" }, 400);
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return respond({ ok: false, error: "rate-limited" }, 429);
  }

  const email = cleanFreeEmail(body?.email);
  const productSlug = cleanProductSlug(body?.productSlug);
  const promoCode = normalisePromoCode(body?.promoCode);
  if (!email || !productSlug) {
    return respond({ ok: false, error: "bad-request" }, 400);
  }

  const db = getAdminDb();
  if (!db) {
    console.error("[free-license] not-configured: FIREBASE_SERVICE_ACCOUNT missing");
    return respond({ ok: false, error: "not-configured" }, 503);
  }

  try {
    const result = await mintFreeLicenseForEmail(db, {
      email,
      productSlug,
      promoCode,
    });
    if (!result.ok) {
      return respond({ ok: false, error: result.error }, 403);
    }
    if (result.existing) {
      return respond({ ok: true, key: result.key, existing: true });
    }
    return respond({
      ok: true,
      key: result.key,
      existing: false,
      source: result.source,
    });
  } catch (e) {
    console.error("[free-license] failed:", e?.message || e);
    return respond({ ok: false, error: "firestore-error" }, 503);
  }
}
