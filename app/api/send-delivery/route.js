/* POST /api/send-delivery — sends the delivery email for a confirmed order.
   Called by the admin panel when an order is marked confirmed.
   Auth: the caller's Firebase ID token must belong to the admin email.
   Sending: Resend (free tier, 100 emails/day). Needs RESEND_API_KEY in
   Vercel env vars — without it the route answers 503 and the admin
   falls back to the manual copy buttons. The download link is only
   accepted when it points at this store's own GitHub release. */

import { buildDeliveryEmail } from "../../../lib/email";

export const runtime = "nodejs";

const ADMIN_EMAIL = "shamim.visuals.bd@gmail.com";
const RELEASE_PREFIX =
  "https://github.com/farabiahmad078-shamim/creative-tools/releases/download/";

/* Tiny in-memory rate limit: 10 sends / minute per IP. */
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

export async function POST(req) {
  let body = null;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "bad-request" }, { status: 400 });
  }
  const order = body?.order;
  const idToken = body?.idToken;
  if (!order?.email || !idToken) {
    return Response.json({ ok: false, error: "bad-request" }, { status: 400 });
  }
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return Response.json({ ok: false, error: "rate-limited" }, { status: 429 });
  }

  /* Verify the Firebase ID token belongs to the admin. */
  try {
    const check = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
    );
    const info = await check.json();
    if (
      !info?.email ||
      info.email !== ADMIN_EMAIL ||
      info.aud !== process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
    ) {
      return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
    }
  } catch {
    return Response.json({ ok: false, error: "token-check-failed" }, { status: 502 });
  }

  if (!process.env.RESEND_API_KEY) {
    return Response.json(
      { ok: false, error: "resend-not-configured" },
      { status: 503 }
    );
  }
  const link = String(order.downloadLink || "");
  if (!link.startsWith(RELEASE_PREFIX)) {
    return Response.json({ ok: false, error: "bad-link" }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(order.email)) {
    return Response.json({ ok: false, error: "bad-email" }, { status: 400 });
  }

  const { html, text } = buildDeliveryEmail({
    name: order.name,
    productName: order.productName,
    downloadLink: link,
    amountBdt: order.amountBdt,
    trxId: order.trxId,
    dateStr: order.dateStr || "",
  });

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Creative Tools <onboarding@resend.dev>",
        to: order.email,
        subject: `আপনার অর্ডার কনফার্ম হয়েছে — ${order.productName || "Creative Shelf"}`,
        html,
        text,
      }),
    });
    if (!res.ok) {
      return Response.json({ ok: false, error: "send-failed" }, { status: 502 });
    }
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false, error: "send-failed" }, { status: 502 });
  }
}
