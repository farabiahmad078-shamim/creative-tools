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

   Flow: dedupe first (an email that already owns an active key is
   shown that key again — even if the offer has since expired, they
   already own it) → gate → mint → {ok:true, key, existing:false}.
   A revoked-only email gets 403 `revoked` (minting fresh would undo
   Shamim's revoke). Without the service account configured the
   route answers 503 `not-configured` and the checkout still lets
   the download through with a "key follows" notice.

   CORS is wide open (Access-Control-Allow-Origin: *) like
   /api/license, for consistency. */

import { FieldValue } from "firebase-admin/firestore";

import { getAdminDb } from "../../../lib/firebase-admin";
import {
  FREE_LICENSE_SOURCE,
  cleanFreeEmail,
  cleanProductSlug,
  freeGateLive,
  generateLicenseKey,
  pickExistingKey,
} from "../../../lib/free-license";
import {
  normaliseCampaign,
  normalisePromo,
  normalisePromoCode,
} from "../../../lib/products";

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
    /* 1 — Dedupe: an email that already owns an active key is shown
       that key again (no second mint). */
    const licSnap = await db
      .collection("licenses")
      .where("email", "==", email)
      .get();
    const existing = pickExistingKey(
      licSnap.docs.map((d) => ({ id: d.id, ...d.data() }))
    );
    if (existing?.revoked) {
      return respond({ ok: false, error: "revoked" }, 403);
    }
    if (existing) {
      return respond({ ok: true, key: existing.key, existing: true });
    }

    /* 2 — Gate, verified server-side from Firestore: a live free
       campaign for this product, a personal free offer for this
       exact email, or a live free promo code. Each leg is allowed
       to fail independently (e.g. a missing composite index on the
       offers query) — it just cannot confirm that leg. */
    const [campSnap, offerSnap, promoSnap] = await Promise.all([
      db
        .collection("campaigns")
        .where("productSlug", "==", productSlug)
        .get()
        .catch((e) => {
          console.error("[free-license] campaigns read failed:", e?.message || e);
          return null;
        }),
      db
        .collection("offers")
        .where("email", "==", email)
        .where("productSlug", "==", productSlug)
        .limit(1)
        .get()
        .catch((e) => {
          console.error("[free-license] offers read failed:", e?.message || e);
          return null;
        }),
      promoCode
        ? db
            .collection("promocodes")
            .where("code", "==", promoCode)
            .where("productSlug", "==", productSlug)
            .limit(1)
            .get()
            .catch((e) => {
              console.error("[free-license] promocodes read failed:", e?.message || e);
              return null;
            })
        : Promise.resolve(null),
    ]);

    const campaigns = campSnap
      ? campSnap.docs.map((d) => normaliseCampaign(d))
      : [];
    let offer = null;
    if (offerSnap && !offerSnap.empty) {
      const d = offerSnap.docs[0].data();
      offer = {
        email: d.email || email,
        productSlug: d.productSlug || productSlug,
        type: d.type === "free" ? "free" : "percent",
        percent: Math.min(100, Math.max(0, Number(d.percent) || 0)),
        note: (d.note || "").trim(),
      };
    }
    const promo =
      promoSnap && !promoSnap.empty
        ? normalisePromo(promoSnap.docs[0])
        : null;

    const gate = freeGateLive({ campaigns, offer, promo, productSlug });
    if (!gate.ok) {
      return respond({ ok: false, error: "no-free-offer" }, 403);
    }

    /* 3 — Mint: a normal license doc, so the admin Licenses tab,
       Revoke/Reset and the plugin treat it exactly like a paid key.
       Doc id IS the key (exact-key lookup only, never enumerable). */
    const key = generateLicenseKey();
    const now = FieldValue.serverTimestamp();
    await db
      .collection("licenses")
      .doc(key)
      .set({
        key,
        email,
        orderId: null,
        status: "active",
        source: FREE_LICENSE_SOURCE,
        createdAt: now,
        updatedAt: now,
        activations: [],
      });
    return respond({ ok: true, key, existing: false, source: gate.source });
  } catch (e) {
    console.error("[free-license] failed:", e?.message || e);
    return respond({ ok: false, error: "firestore-error" }, 503);
  }
}
