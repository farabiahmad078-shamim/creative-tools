/* Manual bKash payment — no online gateway.
   The buyer sends money to the bKash (Personal) number, then submits
   the order form with the Transaction ID. */

/* PLACEHOLDER — replace with the user's confirmed bKash number before
   deploying. Never invent or guess a real number here. */
export const BKASH_NUMBER = "01612574235"; // user's confirmed bKash (Personal) — SQS 35 number, picked 2026-12-06 21:29

/* WhatsApp number that receives the order message — the user's main
   number (62 number), confirmed. */
export const WHATSAPP_NUMBER = "8801843584662";

/* Pre-filled WhatsApp message for an order, opened in the buyer's
   WhatsApp so they can send it to the store. */
export function buildWhatsAppOrderLink(order) {
  const lines = [
    "আসসালামু আলাইকুম, আমি Creative Shelf কিনেছি।",
    `নাম: ${order?.name || ""}`,
    `মোবাইল: ${order?.phone || ""}`,
    `TrxID: ${order?.trxId || ""}`,
    `ইমেইল: ${order?.email || ""}`,
  ];
  const text = lines.join("\n");
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
