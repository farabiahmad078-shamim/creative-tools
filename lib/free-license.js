/* Free-download license keys — pure helpers (no Firebase imports,
   so they are unit-testable in plain Node).
   A free buyer gets ONE personal key, minted server-side by
   POST /api/free-license. The key is a normal license doc
   (source: "free-download", orderId: null, 2 seats like a paid key)
   so the admin Licenses tab, Revoke/Reset and the plugin all treat
   it exactly like a paid key. */

import { generateLicenseKey } from "./licenses";
import {
  campaignIsLive,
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

/* Dedupe: which key (if any) should this email be shown?
   licenses: plain license docs for the email, any source.
   - An active free-download key wins (the buyer already got one free).
   - Else any other active key — e.g. a paid key this buyer already
     owns. Returning it keeps one buyer at 2 seats instead of
     minting a second key worth 2 more seats.
   - If every key for the email is revoked, { revoked: true } —
     minting a fresh one would undo Shamim's revoke.
   - Else null (mint a new one). */
export function pickExistingKey(licenses = []) {
  let activeFree = null;
  let activeAny = null;
  let anyRevoked = false;
  for (const l of licenses || []) {
    if (!l || !l.key) continue;
    if (l.status === "revoked") {
      anyRevoked = true;
      continue;
    }
    if (l.source === FREE_LICENSE_SOURCE && !activeFree) activeFree = l;
    if (!activeAny) activeAny = l;
  }
  if (activeFree) return { key: activeFree.key, existing: true };
  if (activeAny) return { key: activeAny.key, existing: true };
  if (anyRevoked) return { revoked: true };
  return null;
}

export { generateLicenseKey };
