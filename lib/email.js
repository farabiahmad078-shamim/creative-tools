/* Shared delivery-email builder — used by the admin panel (copy/preview)
   and by the /api/send-delivery route (auto-send on confirm).
   Inline styles only, so the design survives Gmail. */

function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export const INSTALL_GUIDE_URL =
  "https://creative-tools-shamim-ahmad.vercel.app/install-guide";
export const STORE_LOGO_URL =
  "https://creative-tools-shamim-ahmad.vercel.app/creative-tools-logo-horizontal.png";

/* fields: name, productName, downloadLink, amountBdt (number), trxId,
   dateStr, licenseKey (the buyer's CS-XXXX-XXXX-XXXX key — without it
   the plugin cannot be activated on first open, so it must travel
   with every delivery message, email or WhatsApp). */
export function buildDeliveryEmail(f) {
  const link = f.downloadLink || "";
  const name = escapeHtml(f.name || "ক্রেতা");
  const product = escapeHtml(f.productName || "Creative Shelf");
  const trx = escapeHtml(f.trxId || "—");
  const amount = typeof f.amountBdt === "number" ? `৳${f.amountBdt}` : "—";
  const date = escapeHtml(f.dateStr || "");
  const licenseKey = String(f.licenseKey || "").trim();
  const keyHtml = licenseKey
    ? `<p style="margin:0 0 6px;font-size:15px;line-height:1.7;color:#333333;text-align:center;">🔑 আপনার লাইসেন্স কি:</p>` +
      `<p style="margin:0 0 6px;font-size:20px;line-height:1.4;color:#111111;text-align:center;font-weight:bold;letter-spacing:1px;">${escapeHtml(licenseKey)}</p>` +
      `<p style="margin:0 0 16px;font-size:13px;line-height:1.6;color:#666666;text-align:center;">প্লাগইন অ্যাক্টিভ করতে এই কী-টি লাগবে — প্লাগইন খুলে কী-টি বসান।</p>`
    : "";
  const keyText = licenseKey
    ? `\nআপনার লাইসেন্স কি: ${licenseKey}\nপ্লাগইন অ্যাক্টিভ করতে এই কী-টি লাগবে — প্লাগইন খুলে কী-টি বসান।\n`
    : "";
  const html =
    `<div style="background:#f2f2f7;padding:24px 12px;font-family:Arial,'Segoe UI',sans-serif;">` +
    `<table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;">` +
    `<tr><td style="background:#0a0a0f;padding:22px;text-align:center;">` +
    `<img src="${STORE_LOGO_URL}" width="220" alt="Creative Tools" style="display:block;margin:0 auto;max-width:220px;">` +
    `</td></tr>` +
    `<tr><td style="padding:28px 28px 8px;">` +
    `<h1 style="margin:0 0 12px;font-size:22px;color:#111111;">আসসালামু আলাইকুম ${name},</h1>` +
    `<p style="margin:0 0 6px;font-size:15px;line-height:1.7;color:#333333;">Creative Tools থেকে ${product} কেনার জন্য আন্তরিক ধন্যবাদ ও কৃতজ্ঞতা। আপনার আস্থাই আমাদের সবচেয়ে বড় পাওয়া।</p>` +
    `<p style="margin:0 0 16px;font-size:13px;line-height:1.6;color:#7c3aed;font-weight:bold;">Thank you for your purchase!</p>` +
    `<p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:#333333;">আপনার অর্ডারটি কনফার্ম হয়েছে। নিচের বাটনে চাপ দিয়ে ডাউনলোড করুন।</p>` +
    `<p style="text-align:center;margin:24px 0;">` +
    `<a href="${escapeHtml(link)}" style="display:inline-block;background:#7c3aed;color:#ffffff;text-decoration:none;font-size:16px;font-weight:bold;padding:14px 32px;border-radius:10px;">⬇ ডাউনলোড করুন</a>` +
    `</p>` +
    `<p style="margin:0 0 16px;font-size:13px;line-height:1.6;color:#666666;text-align:center;">ফাইল: Creative-Shelf-v1.1.3.zip (358 KB) · শুধু Windows<br>বাটন কাজ না করলে এই লিংকটি কপি করে ব্রাউজারে খুলুন:<br><a href="${escapeHtml(link)}" style="color:#7c3aed;word-break:break-all;">${escapeHtml(link)}</a></p>` +
    keyHtml +
    `<p style="text-align:center;margin:8px 0 20px;">` +
    `<a href="${INSTALL_GUIDE_URL}" style="display:inline-block;border:1px solid #7c3aed;color:#7c3aed;text-decoration:none;font-size:14px;font-weight:bold;padding:10px 22px;border-radius:10px;">📖 ইনস্টলেশন গাইড দেখুন</a>` +
    `</p>` +
    `<table width="100%" cellpadding="0" cellspacing="0" style="background:#f7f7fa;border-radius:10px;">` +
    `<tr><td style="padding:14px 18px;font-size:14px;color:#555555;">প্রোডাক্ট</td><td style="padding:14px 18px;font-size:14px;color:#111111;text-align:right;font-weight:bold;">${product}</td></tr>` +
    `<tr><td style="padding:0 18px 14px;font-size:14px;color:#555555;">মূল্য</td><td style="padding:0 18px 14px;font-size:14px;color:#111111;text-align:right;font-weight:bold;">${amount}</td></tr>` +
    `<tr><td style="padding:0 18px 14px;font-size:14px;color:#555555;">TrxID</td><td style="padding:0 18px 14px;font-size:14px;color:#111111;text-align:right;">${trx}</td></tr>` +
    `<tr><td style="padding:0 18px 14px;font-size:14px;color:#555555;">তারিখ</td><td style="padding:0 18px 14px;font-size:14px;color:#111111;text-align:right;">${date}</td></tr>` +
    `</table>` +
    `<p style="margin:20px 0 4px;font-size:13px;line-height:1.6;color:#666666;">ইনস্টলের আগে Premiere Pro আর After Effects বন্ধ করে নেবেন। কোনো সমস্যা হলে এই মেইলের উত্তর দিন।</p>` +
    `</td></tr>` +
    `<tr><td style="padding:16px 28px 22px;border-top:1px solid #eeeeee;text-align:center;font-size:12px;color:#999999;">Creative Tools · shamim.visuals.bd@gmail.com</td></tr>` +
    `</table></div>`;
  const text =
    `আসসালামু আলাইকুম ${f.name || "ক্রেতা"},\n` +
    `Creative Tools থেকে ${f.productName || "Creative Shelf"} কেনার জন্য আন্তরিক ধন্যবাদ ও কৃতজ্ঞতা। আপনার আস্থাই আমাদের সবচেয়ে বড় পাওয়া।\n` +
    `Thank you for your purchase!\n\n` +
    `আপনার অর্ডারটি কনফার্ম হয়েছে।\n\n` +
    `${f.productName || "Creative Shelf"} ডাউনলোড লিংক: ${link}\n` +
    keyText +
    `ইনস্টল গাইড: ${INSTALL_GUIDE_URL}\n\n` +
    `প্রোডাক্ট: ${f.productName || "Creative Shelf"}\n` +
    `মূল্য: ${amount}\n` +
    `TrxID: ${f.trxId || "—"}\n\n` +
    `— Creative Tools · shamim.visuals.bd@gmail.com`;
  return { html, text };
}
