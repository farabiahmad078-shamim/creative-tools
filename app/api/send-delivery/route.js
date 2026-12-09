/* POST /api/send-delivery — sends the delivery email for a confirmed order.
   Called by the admin panel when an order is marked confirmed.
   Auth: the caller's Firebase ID token must belong to the admin email.
   Sending: Resend (free tier, 100 emails/day). Needs RESEND_API_KEY in
   Vercel env vars — without it the route answers 503 and the admin
   falls back to the manual copy buttons. The download link is only
   accepted when it points at this store's own GitHub release.
   Optional: invoicePdfBase64 + invoiceFilename attach the PDF invoice
   (rendered client-side in the admin panel) to the email. */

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
    console.error("[send-delivery] bad-request: missing email or idToken");
    return Response.json({ ok: false, error: "bad-request" }, { status: 400 });
  }
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return Response.json({ ok: false, error: "rate-limited" }, { status: 429 });
  }

  /* Verify the Firebase ID token belongs to the admin. Primary:
     Google tokeninfo (email + aud must match). Fallback: Identity
     Toolkit accounts:lookup, which validates the same token against
     this project's API key — covers tokeninfo quirks where it
     returns no email/aud for a valid token. */
  let authed = false;
  try {
    const check = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
    );
    const info = await check.json();
    if (
      info?.email &&
      info.email === ADMIN_EMAIL &&
      info.aud === process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
    ) {
      authed = true;
    } else {
      console.error(
        "[send-delivery] unauthorized: email=",
        info?.email || "(none)",
        "aud=",
        info?.aud || "(none)",
        "tokeninfo-error=",
        info?.error || info?.error_description || "(none)"
      );
    }
  } catch {
    console.error("[send-delivery] token-check-failed");
  }
  if (!authed) {
    try {
      const lookup = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(
          process.env.NEXT_PUBLIC_FIREBASE_API_KEY || ""
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken }),
        }
      );
      const data = await lookup.json();
      const found = (data?.users || []).find((u) => u?.email === ADMIN_EMAIL);
      if (found) {
        authed = true;
      } else {
        console.error(
          "[send-delivery] unauthorized (lookup): users=",
          JSON.stringify((data?.users || []).map((u) => u?.email || "?")),
          "lookup-error=",
          data?.error?.message || "(none)"
        );
      }
    } catch {
      console.error("[send-delivery] lookup-failed");
    }
  }
  if (!authed) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  if (!process.env.RESEND_API_KEY) {
    console.error("[send-delivery] resend-not-configured: no RESEND_API_KEY in env");
    return Response.json(
      { ok: false, error: "resend-not-configured" },
      { status: 503 }
    );
  }
  const link = String(order.downloadLink || "");
  if (!link.startsWith(RELEASE_PREFIX)) {
    console.error("[send-delivery] bad-link:", link.slice(0, 80));
    return Response.json({ ok: false, error: "bad-link" }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(order.email)) {
    console.error("[send-delivery] bad-email:", order.email);
    return Response.json({ ok: false, error: "bad-email" }, { status: 400 });
  }

  /* Optional PDF invoice attachment: base64 PDF under ~5 MB, filename
     restricted to the Invoice-CT-*.pdf shape. Invalid input is
     ignored (email still goes without it) — never fail the delivery. */
  let attachment = null;
  const pdfB64 = body?.invoicePdfBase64;
  if (typeof pdfB64 === "string" && pdfB64.length > 0) {
    const clean = pdfB64.replace(/\s/g, "");
    const looksB64 = /^[A-Za-z0-9+/]+={0,2}$/.test(clean);
    const approxBytes = Math.floor((clean.length * 3) / 4);
    const name = String(body?.invoiceFilename || "");
    const nameOk = /^Invoice-CT-[0-9]{8}-[A-Z0-9]{4,6}\.pdf$/.test(name);
    if (looksB64 && approxBytes > 1000 && approxBytes < 5 * 1024 * 1024) {
      attachment = {
        filename: nameOk ? name : "Invoice.pdf",
        content: clean,
      };
    }
  }

  const { html, text } = buildDeliveryEmail({
    name: order.name,
    productName: order.productName,
    downloadLink: link,
    /* The buyer cannot activate the plugin without this key — it
       must travel with the delivery email, not just WhatsApp. */
    licenseKey: String(order.licenseKey || "").trim(),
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
        ...(attachment ? { attachments: [attachment] } : {}),
      }),
    });
    if (!res.ok) {
      /* Resend's own error text names the real cause (e.g. the
         onboarding sender may only mail the account owner's own
         address, or an invalid key) — log it and pass it on. */
      const errText = await res.text().catch(() => "");
      console.error(
        "[send-delivery] send-failed: resend",
        res.status,
        errText.slice(0, 300)
      );
      return Response.json(
        { ok: false, error: "send-failed", detail: errText.slice(0, 300) },
        { status: 502 }
      );
    }
    return Response.json({ ok: true, attached: attachment !== null });
  } catch {
    return Response.json({ ok: false, error: "send-failed" }, { status: 502 });
  }
}
