/* Free-download license keys — pure helpers (no Firebase imports,
   so they are unit-testable in plain Node).
   A free buyer gets ONE personal key, minted server-side by
   POST /api/free-license. The key is a normal license doc
   (source: "free-download", orderId: null, 2 seats like a paid key)
   so the admin Licenses tab, Revoke/Reset and the plugin all treat
   it exactly like a paid key.

   SECURITY — the public endpoint must NEVER disclose a key it did
   not mint for a live free offer:
   - The gate runs FIRST, before any lookup of the email's licenses.
     An email with no live free offer gets 403 `no-free-offer` and is
     never shown any key — paid keys are never returned here.
   - Dedupe is FREE-source only: only an active `free-download` key
     for the email is ever returned. A paid key for the same email is
     invisible to this endpoint (the buyer uses the plugin's normal
     activation with it; they do not need a second key).
   - Minting happens inside a Firestore transaction that re-reads
     the email's licenses, so two simultaneous requests mint exactly
     one key instead of two (4 seats). */

import { generateLicenseKey } from "./licenses";
import {
  campaignIsLive,
  normaliseCampaign,
  normalisePromo,
  normalisePromoCode,
  promoIsLive,
} from "./products";

export const FREE_LICENSE_SOURCE = "free-download";

export function cleanFreeEmail(v) {
  const s = String(v || "")
    .trim()
    .toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) ? s : "";
}

export function cleanProductSlug(v) {
  return String(v || "")
    .trim()
    .slice(0, 128);
}

/* Gate: is this buyer entitled to a free key RIGHT NOW?
   campaigns: normalised campaign docs (already filtered by product
   in the query — the productSlug check here is defence in depth).
   offer: the buyer's personal offer doc (or null) — {type, note}.
   promo: the applied promo doc (or null) — normalised, with window.
   A free discount from ANY of the three sources opens the gate —
   the same precedence the checkout uses (a free discount always
   beats a percent one). The server re-checks all three from
   Firestore itself; the client never decides. */
export function freeGateLive({ campaigns = [], offer = null, promo = null, productSlug = "" }) {
  const now = Date.now();
  for (const c of campaigns || []) {
    if (c?.type === "free" && c.productSlug === productSlug && campaignIsLive(c, now)) {
      return { ok: true, source: "campaign", title: c.title || "" };
    }
  }
  if (offer && offer.type === "free" && offer.productSlug === productSlug) {
    return { ok: true, source: "offer", title: offer.note || "" };
  }
  if (promo && promo.type === "free" && promo.productSlug === productSlug && promoIsLive(promo, now)) {
    return { ok: true, source: "promo", title: `প্রোমো কোড ${promo.code}` };
  }
  return { ok: false };
}

/* Dedupe: which FREE key (if any) should this email be shown?
   licenses: plain license docs for the email, any source.
   - An active free-download key wins (the buyer already got one free).
   - A paid key for the same email is NOT returned — it is invisible
     here (see the security note at the top of this file). An email
     with only a paid key is treated as having no key at all.
   - If every key for the email is revoked, { revoked: true } —
     minting a fresh one would undo Shamim's revoke.
   - Else null (mint a new one). */
export function pickExistingKey(licenses = []) {
  let activeFree = null;
  let anyRevoked = false;
  for (const l of licenses || []) {
    if (!l || !l.key) continue;
    if (l.status === "revoked") {
      anyRevoked = true;
      continue;
    }
    if (l.source === FREE_LICENSE_SOURCE && !activeFree) activeFree = l;
  }
  if (activeFree) return { key: activeFree.key, existing: true };
  if (anyRevoked) return { revoked: true };
  return null;
}

/* The whole free-mint decision, testable with a fake `db`:
   db: an Admin-SDK Firestore instance (or a fake with the same
   collection/where/get/runTransaction surface).
   Returns { ok:true, key, existing, source? } or
   { ok:false, error: "no-free-offer" | "revoked" }.
   Throws only on Firestore failure — the route maps that to 503.
   Flow: gate FIRST (no license lookup before it) → transactional
   dedupe (free-only) + mint. */
export async function mintFreeLicenseForEmail(db, { email, productSlug, promoCode = "" }) {
  const promoCodeClean = normalisePromoCode(promoCode);

  /* 1 — Gate, verified server-side from Firestore: a live free
     campaign for this product, a personal free offer for this
     exact email, or a live free promo code. Each leg is allowed
     to fail independently (e.g. a missing composite index on the
     offers query) — it just cannot confirm that leg. Nothing
     about the email's existing licenses is read before this. */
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
    promoCodeClean
      ? db
          .collection("promocodes")
          .where("code", "==", promoCodeClean)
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
    return { ok: false, error: "no-free-offer" };
  }

  /* 2 — Transactional dedupe + mint: the transaction re-reads the
     email's licenses, so two simultaneous requests cannot both
     mint — the second one sees the first one's key and returns it
     (existing: true). Doc id IS the key (exact-key lookup only,
     never enumerable). */
  return db.runTransaction(async (tx) => {
    const licSnap = await tx.get(
      db.collection("licenses").where("email", "==", email)
    );
    const existing = pickExistingKey(
      licSnap.docs.map((d) => ({ id: d.id, ...d.data() }))
    );
    if (existing?.revoked) {
      return { ok: false, error: "revoked" };
    }
    if (existing) {
      return { ok: true, key: existing.key, existing: true };
    }
    const key = generateLicenseKey();
    const now = new Date();
    tx.set(db.collection("licenses").doc(key), {
      key,
      email,
      orderId: null,
      status: "active",
      source: FREE_LICENSE_SOURCE,
      createdAt: now,
      updatedAt: now,
      activations: [],
    });
    return { ok: true, key, existing: false, source: gate.source };
  });
}

export { generateLicenseKey };
