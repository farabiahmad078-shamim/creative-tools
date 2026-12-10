"use client";

import { useEffect, useMemo, useState, Fragment } from "react";

import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import { IconEye, IconEyeOff, IconKey, IconSparkle } from "../components/icons";
import { ADMIN_EMAIL, firebaseConfigured, getFirebase } from "../../lib/firebase";
import { BUILT_IN_PRODUCT, bnDigits, formatPriceBdt, getEffectivePrice, normalise, normaliseCampaign, normalisePromo, normalisePromoCode, promoIsLive, slugify } from "../../lib/products";
import { buildDeliveryEmail } from "../../lib/email";
import { LICENSE_SEATS, activeSeats, generateLicenseKey, licenseTsToMs, normaliseLicense } from "../../lib/licenses";

/* Admin panel — /admin. Firebase Auth (email + password) gates entry,
   and only shamim.visuals.bd@gmail.com is allowed in (the Firestore
   rules enforce the same allowlist server-side). Without Firebase
   configured this page shows the setup notice instead of a login. */

const EMPTY_FORM = {
  name: "",
  slug: "",
  version: "",
  tagline: "",
  description: "",
  priceText: "ফ্রি",
  badge: "ফ্রি",
  priceBdt: 0,
  downloadUrl: "",
  imageUrl: "",
  logoUrl: "",
  meta: "",
  featuresText: "",
  order: 99,
  published: true,
};

function tsMillis(t) {
  try {
    if (!t) return 0;
    if (typeof t.toDate === "function") return t.toDate().getTime();
    if (typeof t.seconds === "number") return t.seconds * 1000;
    return 0;
  } catch {
    return 0;
  }
}

const EMPTY_CAMPAIGN_FORM = {
  title: "",
  productSlug: "creative-shelf",
  type: "percent",
  percent: 10,
  startsAt: "",
  endsAt: "",
  active: true,
};

const EMPTY_PROMO_FORM = {
  code: "",
  productSlug: "creative-shelf",
  type: "percent",
  percent: 10,
  startsAt: "",
  endsAt: "",
  active: true,
};

/* How a free-download email reached the Emails tab. Old records
   have no source — they show the generic label, never a guess. */
function downloadSourceLabel(source) {
  if (source === "individual") return "ইন্ডিভিজুয়াল অফার";
  if (source === "campaign") return "ক্যাম্পেইন";
  if (source === "promo") return "প্রোমো কোড";
  return "ফ্রি ডাউনলোড";
}

/* Bulk emails for personal offers: one email per line, commas also
   work. Returns the unique valid emails plus the invalid ones, so
   the form can save the good ones and report the rest. */
function parseBulkEmails(text) {
  const seen = new Set();
  const valid = [];
  const invalid = [];
  String(text || "")
    .split(/[\n,;]+/)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
    .forEach((email) => {
      if (seen.has(email)) return;
      seen.add(email);
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) valid.push(email);
      else invalid.push(email);
    });
  return { valid, invalid };
}

/* Guided offer creator defaults — start now, end in 7 days. Computed
   fresh on every open/reset so the dates are never stale. */
function freshGuidedForm() {
  const now = Date.now();
  return {
    kind: "campaign-percent", // campaign-percent | campaign-free | offer | promo
    productSlug: "creative-shelf",
    title: "",
    percent: 20,
    valueType: "percent", // offer/promo only: percent | free
    emails: "",
    code: "",
    note: "",
    startsAt: toLocalInput(now),
    endsAt: toLocalInput(now + 7 * 24 * 3600 * 1000),
    active: true,
  };
}

/* One discount row's state at a glance: live / upcoming / ended / off. */
function discountStatus(item, nowMs = Date.now()) {
  if (!item) return { key: "off", label: "বন্ধ", cls: "badge-off" };
  if (item.active === false) return { key: "off", label: "বন্ধ", cls: "badge-off" };
  if (item.startsAt && nowMs < item.startsAt) return { key: "soon", label: "আসছে", cls: "badge-soon" };
  if (item.endsAt && nowMs > item.endsAt) return { key: "ended", label: "শেষ", cls: "badge-off" };
  return { key: "live", label: "চলছে", cls: "badge-live" };
}

function StatusBadge({ item }) {
  const s = discountStatus(item);
  return <span className={s.cls}>{s.key === "live" ? "● " : ""}{s.label}</span>;
}

/* What one discount does to a base price — the same formula as
   getEffectivePrice (Math.round, free beats percent). */
function previewPriceText(base, type, percent) {
  const b = typeof base === "number" ? base : 0;
  if (type === "free") return "ফ্রি";
  const p = Math.min(100, Math.max(0, Number(percent) || 0));
  if (p <= 0) return formatPriceBdt(b);
  return formatPriceBdt(Math.round((b * (100 - p)) / 100));
}

/* ms → datetime-local input value (YYYY-MM-DDTHH:mm). */
function toLocalInput(ms) {
  if (!ms) return "";
  const d = new Date(ms);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

function formatMs(ms) {
  if (!ms) return "—";
  const d = new Date(ms);
  return `${d.toLocaleDateString("bn-BD", { day: "numeric", month: "short", year: "numeric" })} ${d.toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" })}`;
}

function formatDate(t) {
  const ms = tsMillis(t);
  if (!ms) return "—";
  const d = new Date(ms);
  return `${d.toLocaleDateString("bn-BD", { day: "numeric", month: "short", year: "numeric" })} ${d.toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" })}`;
}

/* English date for the invoice (invoices are in English). */
function formatDateEn(t) {
  const ms = tsMillis(t);
  if (!ms) return "—";
  const d = new Date(ms);
  return `${d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      return true;
    } catch {
      return false;
    }
  }
}

function csvCell(v) {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/* Collapsible help prose — the heading stays visible, the long
   explanation hides behind "আরো" so the lists below stay in view.
   Default collapsed; one toggle per section, independent state. */
function HelpCollapse({ children }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {open && children}
      <button
        type="button"
        className="help-toggle"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        {open ? "কম দেখান" : "আরো"}
      </button>
    </>
  );
}

export default function Admin() {
  const [status, setStatus] = useState("checking"); // checking | no-config | login | ready
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [tab, setTab] = useState("emails");
  const [emails, setEmails] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [licenses, setLicenses] = useState([]);
  const [licenseSearch, setLicenseSearch] = useState("");
  const [campaigns, setCampaigns] = useState([]);
  const [offers, setOffers] = useState([]);
  const [promos, setPromos] = useState([]);
  const [editingCampaign, setEditingCampaign] = useState(null); // null | "new" | id
  const [campaignForm, setCampaignForm] = useState(EMPTY_CAMPAIGN_FORM);
  const [savingCampaign, setSavingCampaign] = useState(false);
  const [editingPromo, setEditingPromo] = useState(null); // null | "new" | id
  const [promoForm, setPromoForm] = useState(EMPTY_PROMO_FORM);
  const [savingPromo, setSavingPromo] = useState(false);
  const [guided, setGuided] = useState(() => freshGuidedForm());
  const [savingGuided, setSavingGuided] = useState(false);
  const [priceEdits, setPriceEdits] = useState({});
  const [savingPrice, setSavingPrice] = useState(null);
  const [orderSearch, setOrderSearch] = useState("");
  const [copiedOrdersAll, setCopiedOrdersAll] = useState("");
  const [dataLoading, setDataLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [mintEmail, setMintEmail] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const [emailPreview, setEmailPreview] = useState(null); // order or null
  const [copiedAll, setCopiedAll] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState(null); // null | "new" | product id
  const [form, setForm] = useState(EMPTY_FORM);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);

  /* ---- auth gate ---- */
  useEffect(() => {
    if (!firebaseConfigured) {
      setStatus("no-config");
      return;
    }
    let unsub = null;
    getFirebase()
      .then(async (fb) => {
        if (!fb) {
          setStatus("no-config");
          return;
        }
        const { onAuthStateChanged, signOut } = await import("firebase/auth");
        unsub = onAuthStateChanged(fb.auth, async (user) => {
          if (user && user.email === ADMIN_EMAIL) {
            setUserEmail(user.email);
            setStatus("ready");
            loadData(fb.db);
          } else if (user) {
            await signOut(fb.auth);
            setLoginError(
              "এই অ্যাডমিন প্যানেলে শুধু অ্যাডমিন (shamim.visuals.bd@gmail.com) লগইন করতে পারবেন।"
            );
            setStatus("login");
          } else {
            setStatus("login");
          }
        });
      })
      .catch(() => setStatus("no-config"));
    return () => {
      if (unsub) unsub();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadData(db) {
    setDataLoading(true);
    setNotice("");
    try {
      const { collection, getDocs } = await import("firebase/firestore");
      const [es, ps, os, cs, ofs, prs] = await Promise.all([
        getDocs(collection(db, "emails")),
        getDocs(collection(db, "products")),
        getDocs(collection(db, "orders")),
        getDocs(collection(db, "campaigns")),
        getDocs(collection(db, "offers")),
        getDocs(collection(db, "promocodes")),
      ]);
      setEmails(
        es.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => tsMillis(b.createdAt) - tsMillis(a.createdAt))
      );
      setProducts(
        ps.docs
          .map((d) => normalise(d))
          .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
      );
      setOrders(
        os.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => tsMillis(b.createdAt) - tsMillis(a.createdAt))
      );
      setCampaigns(
        cs.docs
          .map((d) => normaliseCampaign(d))
          .sort((a, b) => (b.startsAt || 0) - (a.startsAt || 0))
      );
      setOffers(
        ofs.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => tsMillis(b.createdAt) - tsMillis(a.createdAt))
      );
      setPromos(
        prs.docs
          .map((d) => normalisePromo(d))
          .sort((a, b) => tsMillis(b.createdAt) - tsMillis(a.createdAt))
      );
      /* Licenses load separately, with their own try/catch: until
         the new /licenses rules are published, this read is denied
         — and that must NOT take down the whole panel (the other
         tabs load fine without it). */
      try {
        const ls = await getDocs(collection(db, "licenses"));
        setLicenses(
          ls.docs
            .map((d) => normaliseLicense(d))
            .sort((a, b) => tsMillis(b.createdAt) - tsMillis(a.createdAt))
        );
      } catch {
        setLicenses([]);
      }
    } catch {
      setNotice("ডেটা লোড করা যায়নি — Firestore Rules ঠিক আছে কি না দেখুন (FIREBASE-SETUP-BN.md)।");
    }
    setDataLoading(false);
  }

  async function handleLogin(e) {
    e.preventDefault();
    setLoginError("");
    const fb = await getFirebase();
    if (!fb) return;
    try {
      const { signInWithEmailAndPassword, signOut } = await import("firebase/auth");
      const cred = await signInWithEmailAndPassword(fb.auth, loginEmail.trim(), loginPass);
      if (cred.user.email !== ADMIN_EMAIL) {
        await signOut(fb.auth);
        setLoginError("এই অ্যাডমিন প্যানেলে শুধু অ্যাডমিন লগইন করতে পারবেন।");
      }
    } catch {
      setLoginError("ইমেইল বা পাসওয়ার্ড ভুল, অথবা অ্যাকাউন্টটি এখনো তৈরি হয়নি।");
    }
  }

  async function handleSignOut() {
    const fb = await getFirebase();
    if (!fb) return;
    const { signOut } = await import("firebase/auth");
    await signOut(fb.auth);
  }

  /* ---- emails tab ---- */
  const filteredEmails = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return emails;
    return emails.filter(
      (e) =>
        (e.email || "").toLowerCase().includes(q) ||
        (e.productName || "").toLowerCase().includes(q) ||
        (e.productSlug || "").toLowerCase().includes(q)
    );
  }, [emails, search]);

  async function copyOne(email, id) {
    const ok = await copyText(email);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((v) => (v === id ? null : v)), 1500);
    }
  }

  /* Download link for an order: from the ordered product, falling back
     to the built-in one. */
  function getDeliveryLink(order) {
    const product = products.find((p) => p.slug === order.productSlug);
    return (
      product?.downloadUrl ||
      (order.productSlug === BUILT_IN_PRODUCT.slug
        ? BUILT_IN_PRODUCT.downloadUrl
        : "")
    );
  }

  /* Ready-to-send WhatsApp message for a confirmed order: plain text,
     download link + install guide in one paste. */
  /* The WhatsApp delivery message — shared by Copy and the wa.me link. */
  function deliveryMessage(order) {
    const link = getDeliveryLink(order);
    /* The key travels ONLY with a confirmed order. A license exists
       only because the order was confirmed once — but if Shamim
       toggles it back to pending (TrxID turned out wrong), the key
       must not ride along in a WhatsApp/email message anymore. */
    const lic =
      order.status === "confirmed" ? findLicenseForOrder(order.id) : null;
    return (
      `আসসালামু আলাইকুম প্রিয় ভাই/বোন,\n` +
      `Creative Tools থেকে ${order.productName || "Creative Shelf"} কেনার জন্য আন্তরিক ধন্যবাদ।\n\n` +
      `⬇️ ডাউনলোড লিংক: ${link}\n\n` +
      (lic
        ? `🔑 আপনার লাইসেন্স কি: *${lic.key}*\nপ্লাগইন অ্যাক্টিভ করতে এই কী-টি লাগবে — প্লাগইন খুলে কী-টি বসান।\n\n`
        : "") +
      `ইনস্টল করার আগে গাইডটি পড়ে নিন:\n` +
      `📖 https://creative-tools-shamim-ahmad.vercel.app/install-guide\n` +
      `আর Premiere Pro ও After Effects বন্ধ করে নিন।\n\n` +
      `কোনো সমস্যা হলে এই নাম্বারে মেসেজ দিন।\n` +
      `ধন্যবাদ\n` +
      `— Creative Tools`
    );
  }

  /* wa.me link to the buyer with the message pre-filled — WhatsApp
     opens with the text ready, one tap on Send delivers it. This is
     the closest to auto-send WhatsApp allows without the paid
     Business API; no app can send a WhatsApp message fully by itself. */
  function buyerWhatsAppLink(order) {
    const digits = (order.phone || "").replace(/\D/g, "");
    if (!/^01[3-9]\d{8}$/.test(digits)) return "";
    return `https://wa.me/88${digits}?text=${encodeURIComponent(
      deliveryMessage(order)
    )}`;
  }

  async function copyDeliveryMessage(order) {
    const ok = await copyText(deliveryMessage(order));
    if (ok) {
      setCopiedId(`msg-${order.id}`);
      window.setTimeout(
        () => setCopiedId((v) => (v === `msg-${order.id}` ? null : v)),
        1500
      );
    }
  }

  /* mailto: link — opens Gmail with the delivery message pre-filled
     (plain text only; the designed HTML version comes from "ইমেইল
     কপি"). This is the email twin of the WhatsApp wa.me button: one
     tap on Send delivers it. Used when the Resend daily limit is
     exhausted, or whenever he prefers to review before sending. */
  function mailToLink(order) {
    const { text } = buildEmailHtml(order);
    const subject = `আপনার অর্ডার কনফার্ম হয়েছে — ${
      order.productName || "Creative Shelf"
    }`;
    return `mailto:${order.email || ""}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(text)}`;
  }

  /* On-demand email send (same API as the confirm-toggle auto-send),
     with the PDF invoice attached when it renders. */
  async function handleSendEmail(order) {
    setNotice("ইনভয়েস তৈরি হচ্ছে…");
    const pdf = await generateInvoicePdf(order);
    setNotice("ইমেইল পাঠানো হচ্ছে…");
    const result = await sendDeliveryEmail(order, pdf);
    if (result.ok) {
      try {
        const fb = await getFirebase();
        const { doc, updateDoc } = await import("firebase/firestore");
        await updateDoc(doc(fb.db, "orders", order.id), { emailSent: true });
        setOrders((list) =>
          list.map((o) => (o.id === order.id ? { ...o, emailSent: true } : o))
        );
      } catch {
        // email went out; only the flag failed to save.
      }
      setNotice(
        result.attached
          ? `✓ ${order.email}-এ ডেলিভারি ইমেইল পাঠানো হয়েছে (ইনভয়েস PDF সংযুক্ত)।`
          : `✓ ${order.email}-এ ডেলিভারি ইমেইল পাঠানো হয়েছে, কিন্তু ইনভয়েস PDF সংযুক্ত করা যায়নি — “ইনভয়েস” বাটন দিয়ে ম্যানুয়ালি পাঠান।`
      );
    } else {
      const why =
        result.error === "resend-not-configured"
          ? "Resend চাবি Vercel-এ পাওয়া যায়নি — চাবিটা আবার যুক্ত করতে হবে।"
          : result.error === "unauthorized"
            ? "লগইন যাচাই হয়নি — লগআউট করে আবার লগইন করুন।"
            : result.error === "bad-link"
              ? "প্রোডাক্টের ডাউনলোড লিংক ঠিক নয়।"
              : result.error === "bad-email"
                ? "ক্রেতার ইমেইল ঠিকানা ভুল।"
                : result.error === "send-failed"
                  ? `Resend মেইলটি ফেরত দিয়েছে${result.detail ? ` — ${result.detail}` : ""}।`
                  : "অজানা কারণে পাঠানো যায়নি।";
      setNotice(
        `ইমেইল পাঠানো যায়নি — ${why} “ইমেইল কপি” দিয়ে ম্যানুয়ালি পাঠান।`
      );
    }
  }

  function escapeHtml(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* Professional HTML email for a confirmed order — shared builder in
     lib/email.js (the auto-send API route uses the same one). */
  function buildEmailHtml(order) {
    /* The license key must travel with the delivery email — the
       buyer cannot activate the plugin without it. Look it up from
       the Licenses tab state (minted at confirm time). Only for a
       confirmed order: an order toggled back to pending must never
       carry its key in a message again. */
    const lic =
      order?.status === "confirmed" && order?.id
        ? findLicenseForOrder(order.id)
        : null;
    return buildDeliveryEmail({
      name: order.name || "ক্রেতা",
      productName: order.productName || "Creative Shelf",
      downloadLink: getDeliveryLink(order),
      amountBdt: order.amountBdt,
      trxId: order.trxId || "—",
      dateStr: formatDate(order.createdAt),
      licenseKey: lic?.key || "",
    });
  }

  /* Printable PDF invoice for a confirmed order: opens in a new tab
     with a print button (browser Print → Save as PDF). Attach the
     saved PDF to the email — Gmail can't auto-attach from a copy. */
  function invoiceNumber(order) {
    const d = order?.createdAt?.toDate
      ? order.createdAt.toDate()
      : new Date(order?.createdAt || Date.now());
    const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(
      d.getDate()
    ).padStart(2, "0")}`;
    const tail = String(order?.id || "0000").slice(-6).toUpperCase();
    return `CT-${ymd}-${tail}`;
  }

  function buildInvoiceHtml(order) {
    const name = escapeHtml(order.name || "Customer");
    const product = escapeHtml(order.productName || "Creative Shelf");
    const trx = escapeHtml(order.trxId || "—");
    const email = escapeHtml(order.email || "—");
    const phone = escapeHtml(order.phone || "—");
    const amount =
      typeof order.amountBdt === "number" ? `৳${order.amountBdt}` : "—";
    const date = escapeHtml(formatDateEn(order.createdAt));
    const logo =
      "https://creative-tools-shamim-ahmad.vercel.app/creative-tools-logo.png";
    return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Invoice ${invoiceNumber(
      order
    )}</title><style>
      *{box-sizing:border-box} body{margin:0;background:#f2f2f7;font-family:Arial,'Segoe UI',sans-serif;color:#111}
      .sheet{max-width:680px;margin:24px auto;background:#fff;border-radius:12px;overflow:hidden}
      .head{display:flex;align-items:center;gap:14px;padding:22px 28px;border-bottom:1px solid #eee}
      .head img{width:52px;height:52px;border-radius:12px}
      .head .brand-name{font-size:26px;font-weight:800;color:#111;line-height:1.1}
      .head .brand-tag{font-size:11px;font-weight:700;letter-spacing:.18em;color:#888;margin-top:3px}
      .body{padding:28px}
      h1{margin:0 0 4px;font-size:26px} .sub{color:#666;font-size:14px;margin:0 0 20px}
      .row{display:flex;gap:16px;flex-wrap:wrap;margin-bottom:20px}
      .box{flex:1;min-width:220px;background:#f7f7fa;border-radius:10px;padding:14px 16px;font-size:14px;line-height:1.8}
      .box b{display:block;font-size:12px;color:#666;text-transform:uppercase;letter-spacing:.08em}
      table{width:100%;border-collapse:collapse;font-size:15px;margin-bottom:20px}
      th,td{padding:12px;border-bottom:1px solid #eee;text-align:left}
      th{background:#f7f7fa} td.num,th.num{text-align:right}
      .total td{font-weight:bold;font-size:17px;border-bottom:none}
      .pay-card{background:linear-gradient(135deg,rgba(226,19,110,.08),rgba(124,58,237,.05));border:1px solid rgba(226,19,110,.3);border-left:4px solid #E2136E;border-radius:12px;padding:16px 18px;margin-bottom:20px}
      .pay-card .lbl{font-size:12px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#888}
      .pay-card .row2{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:8px}
      .pay-card .method{font-size:24px;font-weight:800;color:#E2136E;line-height:1.1}
      .pay-card .method-sub{font-size:13px;color:#666;margin-top:3px}
      .pay-card .paid{background:#16a34a;color:#fff;font-size:13px;font-weight:800;border-radius:999px;padding:7px 16px;white-space:nowrap}
      .pay-card .trx{font-size:14px;color:#333;margin-top:12px;padding-top:12px;border-top:1px solid rgba(226,19,110,.18)}
      .foot{text-align:center;font-size:12px;color:#888;border-top:1px solid #eee;padding:16px}
      .actions{text-align:center;padding:0 0 24px}
      .actions button{background:#7c3aed;color:#fff;border:0;border-radius:10px;padding:12px 26px;font-size:16px;font-weight:bold;cursor:pointer}
      @page{size:A4;margin:14mm}
      @media print{body{background:#fff}.sheet{margin:0;max-width:none;border-radius:0}.actions{display:none}}
    </style></head><body><div class="sheet">
      <div class="head"><img src="${logo}" alt="Creative Tools"><div><div class="brand-name">Creative Tools</div><div class="brand-tag">RESOURCE FOR EDITORS</div></div></div>
      <div class="body">
        <h1>Invoice</h1>
        <p class="sub">Invoice No: ${invoiceNumber(order)} · Date: ${date}</p>
        <div class="row">
          <div class="box"><b>Billed To</b>${name}<br>${email}<br>${phone}</div>
          <div class="box"><b>From</b>Creative Tools<br>shamim.visuals.bd@gmail.com<br>+880 1843-584662</div>
        </div>
        <table><tr><th>Description</th><th class="num">Qty</th><th class="num">Amount</th></tr>
        <tr><td>${product}</td><td class="num">1</td><td class="num">${amount}</td></tr>
        <tr class="total"><td colspan="2">Total</td><td class="num">${amount}</td></tr></table>
        <div class="pay-card">
          <div class="lbl">Payment Method</div>
          <div class="row2"><div><div class="method">bKash</div><div class="method-sub">Personal Account · Send Money</div></div><span class="paid">✓ PAID</span></div>
          <div class="trx">Transaction ID (TrxID): <b>${trx}</b> — verified</div>
        </div>
        <p style="font-size:14px;line-height:1.7;color:#333">Thank you for purchasing from Creative Tools. Before installing, please close Premiere Pro and After Effects.</p>
      </div>
      <div class="foot">This is a computer-generated invoice · Creative Tools · creative-tools-shamim-ahmad.vercel.app</div>
      <div class="actions"><button onclick="window.print()">🖨 Print / Save as PDF</button></div>
    </div><script>window.addEventListener('load',function(){setTimeout(function(){window.print()},700)});<\/script></body></html>`;
  }

  function openInvoice(order) {
    const w = window.open("", "_blank", "width=820,height=900");
    if (!w) return;
    w.document.write(buildInvoiceHtml(order));
    w.document.close();
    w.focus();
  }

  /* Invoice sheet as INLINE-styled HTML (no <style> block, no classes)
     so html2canvas can render it in a hidden div without leaking
     styles into the admin page. Same content as buildInvoiceHtml. */
  function invoiceSheetInline(order) {
    const name = escapeHtml(order.name || "Customer");
    const product = escapeHtml(order.productName || "Creative Shelf");
    const trx = escapeHtml(order.trxId || "—");
    const email = escapeHtml(order.email || "—");
    const phone = escapeHtml(order.phone || "—");
    const amount =
      typeof order.amountBdt === "number" ? `৳${order.amountBdt}` : "—";
    const date = escapeHtml(formatDateEn(order.createdAt));
    const logo =
      "https://creative-tools-shamim-ahmad.vercel.app/creative-tools-logo.png";
    return (
      `<div style="width:680px;background:#ffffff;color:#111111;font-family:Arial,'Segoe UI',sans-serif;">` +
      `<div style="display:flex;align-items:center;gap:14px;padding:22px 28px;border-bottom:1px solid #eeeeee;"><img src="${logo}" alt="Creative Tools" style="width:52px;height:52px;border-radius:12px;display:block;"><div><div style="font-size:26px;font-weight:800;color:#111111;line-height:1.1;">Creative Tools</div><div style="font-size:11px;font-weight:700;letter-spacing:0.18em;color:#888888;margin-top:3px;">RESOURCE FOR EDITORS</div></div></div>` +
      `<div style="padding:28px;">` +
      `<div style="font-size:26px;font-weight:bold;margin:0 0 4px;">Invoice</div>` +
      `<div style="font-size:14px;color:#666666;margin:0 0 20px;">Invoice No: ${invoiceNumber(order)} · Date: ${date}</div>` +
      `<table style="width:100%;border-collapse:collapse;margin-bottom:20px;"><tr>` +
      `<td style="width:50%;vertical-align:top;padding-right:8px;"><div style="background:#f7f7fa;border-radius:10px;padding:14px 16px;font-size:14px;line-height:1.8;"><b style="display:block;font-size:12px;color:#666666;">Billed To</b>${name}<br>${email}<br>${phone}</div></td>` +
      `<td style="width:50%;vertical-align:top;padding-left:8px;"><div style="background:#f7f7fa;border-radius:10px;padding:14px 16px;font-size:14px;line-height:1.8;"><b style="display:block;font-size:12px;color:#666666;">From</b>Creative Tools<br>shamim.visuals.bd@gmail.com<br>+880 1843-584662</div></td>` +
      `</tr></table>` +
      `<table style="width:100%;border-collapse:collapse;font-size:15px;margin-bottom:20px;"><tr><th style="padding:12px;border-bottom:1px solid #eeeeee;background:#f7f7fa;text-align:left;">Description</th><th style="padding:12px;border-bottom:1px solid #eeeeee;background:#f7f7fa;text-align:right;">Qty</th><th style="padding:12px;border-bottom:1px solid #eeeeee;background:#f7f7fa;text-align:right;">Amount</th></tr>` +
      `<tr><td style="padding:12px;border-bottom:1px solid #eeeeee;">${product}</td><td style="padding:12px;border-bottom:1px solid #eeeeee;text-align:right;">1</td><td style="padding:12px;border-bottom:1px solid #eeeeee;text-align:right;">${amount}</td></tr>` +
      `<tr><td colspan="2" style="padding:12px;font-weight:bold;font-size:17px;">Total</td><td style="padding:12px;text-align:right;font-weight:bold;font-size:17px;">${amount}</td></tr></table>` +
      `<div style="background:rgba(226,19,110,0.07);border:1px solid rgba(226,19,110,0.30);border-left:4px solid #E2136E;border-radius:12px;padding:16px 18px;margin-bottom:20px;">` +
      `<div style="font-size:12px;font-weight:700;letter-spacing:0.1em;color:#888888;">PAYMENT METHOD</div>` +
      `<div style="display:flex;align-items:center;justify-content:space-between;margin-top:8px;"><div><div style="font-size:24px;font-weight:800;color:#E2136E;line-height:1.1;">bKash</div><div style="font-size:13px;color:#666666;margin-top:3px;">Personal Account · Send Money</div></div><span style="background:#16a34a;color:#ffffff;font-size:13px;font-weight:800;border-radius:999px;padding:7px 16px;">✓ PAID</span></div>` +
      `<div style="font-size:14px;color:#333333;margin-top:12px;padding-top:12px;border-top:1px solid rgba(226,19,110,0.18);">Transaction ID (TrxID): <b>${trx}</b> — verified</div>` +
      `</div>` +
      `<p style="font-size:14px;line-height:1.7;color:#333333;">Thank you for purchasing from Creative Tools. Before installing, please close Premiere Pro and After Effects.</p>` +
      `</div>` +
      `<div style="text-align:center;font-size:12px;color:#888888;border-top:1px solid #eeeeee;padding:16px;">This is a computer-generated invoice · Creative Tools · creative-tools-shamim-ahmad.vercel.app</div>` +
      `</div>`
    );
  }

  /* Render the invoice sheet in the browser and build a one-page
     A4 PDF. Returns { base64, filename } or null when anything
     fails — the caller must still send the email without the
     attachment. */
  async function generateInvoicePdf(order) {
    try {
      const { jsPDF } = await import("jspdf");
      const html2canvas = (await import("html2canvas")).default;
      const host = document.createElement("div");
      host.style.cssText =
        "position:fixed;left:-10000px;top:0;width:680px;background:#ffffff;";
      host.innerHTML = invoiceSheetInline(order);
      document.body.appendChild(host);
      try {
        /* The hosted logo may not allow cross-origin reads; if it
           fails, swap it for styled text so the header isn't blank. */
        const img = host.querySelector("img");
        if (img) {
          const ok = await new Promise((resolve) => {
            const test = new Image();
            test.crossOrigin = "anonymous";
            test.onload = () => resolve(true);
            test.onerror = () => resolve(false);
            test.src = img.src;
            window.setTimeout(() => resolve(false), 4000);
          });
          if (!ok) {
            /* The brand name is separate HTML text, so a failed
               icon just disappears instead of leaving a gap. */
            const span = document.createElement("span");
            img.replaceWith(span);
          }
        }
        const canvas = await html2canvas(host, {
          scale: 2,
          useCORS: true,
          backgroundColor: "#ffffff",
          logging: false,
        });
        const imgData = canvas.toDataURL("image/jpeg", 0.92);
        const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
        const pageW = 210;
        const pageH = 297;
        const imgW = pageW;
        const imgH = (canvas.height * pageW) / canvas.width;
        let heightLeft = imgH;
        let position = 0;
        pdf.addImage(imgData, "JPEG", 0, position, imgW, imgH);
        heightLeft -= pageH;
        while (heightLeft > 0) {
          position -= pageH;
          pdf.addPage();
          pdf.addImage(imgData, "JPEG", 0, position, imgW, imgH);
          heightLeft -= pageH;
        }
        const base64 = pdf.output("datauristring").split(",")[1] || "";
        if (!base64) return null;
        return {
          base64,
          filename: `Invoice-${invoiceNumber(order)}.pdf`,
        };
      } finally {
        host.remove();
      }
    } catch {
      return null;
    }
  }

  /* Copy the email as rich HTML so pasting into Gmail keeps the design
     (logo, button, colours). Falls back to plain text. */
  async function copyEmailTemplate(order) {
    const { html, text } = buildEmailHtml(order);
    let ok = false;
    try {
      if (typeof ClipboardItem !== "undefined") {
        const item = new ClipboardItem({
          "text/html": new Blob([html], { type: "text/html" }),
          "text/plain": new Blob([text], { type: "text/plain" }),
        });
        await navigator.clipboard.write([item]);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) ok = await copyText(text);
    if (ok) {
      setCopiedId(`email-${order.id}`);
      window.setTimeout(
        () => setCopiedId((v) => (v === `email-${order.id}` ? null : v)),
        1500
      );
    }
  }

  async function copyAll() {
    const list = filteredEmails.map((e) => e.email).filter(Boolean);
    if (!list.length) return;
    const ok = await copyText(list.join(", "));
    if (ok) {
      setCopiedAll(
        `${list.length}টি ইমেইল কপি হয়েছে — Gmail-এ BCC-তে বসিয়ে সবাইকে একসাথে মেইল করতে পারবেন।`
      );
    }
  }

  function downloadCsv() {
    const rows = [["Email", "Product", "Date"]];
    filteredEmails.forEach((e) =>
      rows.push([e.email || "", e.productName || e.productSlug || "", formatDate(e.createdAt)])
    );
    const csv = rows.map((r) => r.map(csvCell).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "creative-tools-emails.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  async function deleteEmail(id) {
    if (!window.confirm("এই ইমেইলটি মুছে ফেলবেন?")) return;
    const fb = await getFirebase();
    if (!fb) return;
    const { doc, deleteDoc } = await import("firebase/firestore");
    await deleteDoc(doc(fb.db, "emails", id));
    setEmails((list) => list.filter((e) => e.id !== id));
  }

  /* ---- orders tab ---- */
  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        (o.name || "").toLowerCase().includes(q) ||
        (o.phone || "").includes(q) ||
        (o.email || "").toLowerCase().includes(q) ||
        (o.trxId || "").toLowerCase().includes(q) ||
        (o.productName || "").toLowerCase().includes(q)
    );
  }, [orders, orderSearch]);

  async function copyAllOrders() {
    const list = filteredOrders.map((o) => o.email).filter(Boolean);
    if (!list.length) return;
    const ok = await copyText(list.join(", "));
    if (ok) {
      setCopiedOrdersAll(
        `${list.length}টি ক্রেতার ইমেইল কপি হয়েছে — Gmail-এ BCC-তে বসিয়ে সবাইকে একসাথে মেইল করতে পারবেন।`
      );
    }
  }

  function downloadOrdersCsv() {
    const rows = [["Name", "Phone", "Email", "TrxID", "Product", "Amount (BDT)", "Status", "Date"]];
    filteredOrders.forEach((o) =>
      rows.push([
        o.name || "",
        o.phone || "",
        o.email || "",
        o.trxId || "",
        o.productName || o.productSlug || "",
        o.amountBdt ?? "",
        o.status || "pending",
        formatDate(o.createdAt),
      ])
    );
    const csv = rows.map((r) => r.map(csvCell).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "creative-tools-orders.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  async function deleteOrder(id) {
    if (!window.confirm("এই অর্ডারটি মুছে ফেলবেন?")) return;
    const fb = await getFirebase();
    if (!fb) return;
    const { doc, deleteDoc } = await import("firebase/firestore");
    await deleteDoc(doc(fb.db, "orders", id));
    setOrders((list) => list.filter((o) => o.id !== id));
  }

  /* ---- licenses tab ---- */
  const filteredLicenses = useMemo(() => {
    const q = licenseSearch.trim().toLowerCase();
    if (!q) return licenses;
    return licenses.filter(
      (l) =>
        (l.email || "").toLowerCase().includes(q) ||
        (l.key || "").toLowerCase().includes(q) ||
        (l.orderId || "").toLowerCase().includes(q)
    );
  }, [licenses, licenseSearch]);

  function findLicenseForOrder(orderId) {
    return licenses.find((l) => l.orderId === orderId) || null;
  }

  async function copyLicenseKey(lic) {
    const ok = await copyText(lic.key);
    if (ok) {
      setCopiedId(`lic-${lic.id}`);
      window.setTimeout(
        () => setCopiedId((v) => (v === `lic-${lic.id}` ? null : v)),
        1500
      );
    }
  }

  /* Mint a license for a confirmed order — once only. An order
     confirmed before this system (or re-confirmed after going back
     to pending) reuses its existing key instead of making a
     duplicate. Returns the license or null. */
  async function ensureLicenseForOrder(order) {
    const email = (order.email || "").trim().toLowerCase();
    if (!email) return null;
    const existing = findLicenseForOrder(order.id);
    if (existing) return existing;
    const fb = await getFirebase();
    if (!fb) return null;
    try {
      const { collection, doc, getDocs, limit, query, serverTimestamp, setDoc, where } =
        await import("firebase/firestore");
      /* Double-check Firestore itself — panel state may be stale
         if it has been open a while. */
      const snap = await getDocs(
        query(
          collection(fb.db, "licenses"),
          where("orderId", "==", order.id),
          limit(1)
        )
      );
      if (!snap.empty) {
        const found = normaliseLicense(snap.docs[0]);
        setLicenses((list) =>
          list.some((l) => l.id === found.id) ? list : [found, ...list]
        );
        return found;
      }
      const key = generateLicenseKey();
      const data = {
        key,
        email,
        orderId: order.id,
        status: "active",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        activations: [],
      };
      await setDoc(doc(fb.db, "licenses", key), data);
      const lic = {
        id: key,
        ...data,
        /* Local display copy: serverTimestamp has no value yet —
           a plain {seconds} renders the same date right away. */
        createdAt: { seconds: Math.floor(Date.now() / 1000) },
        updatedAt: { seconds: Math.floor(Date.now() / 1000) },
      };
      setLicenses((list) => [lic, ...list]);
      return lic;
    } catch {
      setNotice("লাইসেন্স কি বানানো যায়নি — Firestore Rules দেখুন।");
      return null;
    }
  }

  /* Mint a free key for an email by hand — the manual fallback
     when the free download could not mint one itself (e.g. the
     server service account is not set up yet), and the way to give
     a key to a free buyer who lost theirs. Same doc shape as
     /api/free-license mints; an email that already has a free key
     gets that key back instead of a second one. */
  async function mintFreeLicense(emailRaw) {
    const email = (emailRaw || "").trim().toLowerCase();
    if (!email) return null;
    const fb = await getFirebase();
    if (!fb) return null;
    try {
      const { collection, doc, getDocs, query, serverTimestamp, setDoc, where } =
        await import("firebase/firestore");
      /* Single-field query (no composite index needed); filter the
         source in code. */
      const snap = await getDocs(
        query(collection(fb.db, "licenses"), where("email", "==", email))
      );
      const existingDoc = snap.docs.find((d) => {
        const v = d.data() || {};
        return v.source === "free-download" && v.status !== "revoked";
      });
      if (existingDoc) {
        const found = normaliseLicense(existingDoc);
        setNotice(`এই ইমেইলের ফ্রি কী আগেই বানানো আছে: ${found.key}`);
        return found;
      }
      const key = generateLicenseKey();
      const data = {
        key,
        email,
        orderId: null,
        status: "active",
        source: "free-download",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        activations: [],
      };
      await setDoc(doc(fb.db, "licenses", key), data);
      const nowSeconds = { seconds: Math.floor(Date.now() / 1000) };
      const lic = {
        id: key,
        ...data,
        createdAt: nowSeconds,
        updatedAt: nowSeconds,
      };
      setLicenses((list) => [lic, ...list]);
      setNotice(`ফ্রি কী বানানো হয়েছে: ${key} — বায়ারকে পাঠিয়ে দিন।`);
      return lic;
    } catch {
      setNotice("ফ্রি কী বানানো যায়নি — Firestore Rules দেখুন।");
      return null;
    }
  }

  /* Typed-email mint: the Emails-tab box. Same dedupe + notice as the
     per-row button; clears the box only when a key was minted/shown. */
  async function mintTypedEmail() {
    const email = (mintEmail || "").trim().toLowerCase();
    if (!/.+@.+\..+/.test(email)) {
      setNotice("সঠিক ইমেইল লিখুন।");
      return;
    }
    const lic = await mintFreeLicense(email);
    if (lic) setMintEmail("");
  }

  /* One license-doc write (admin rules allow it). Patches local
     state the same way so the tab updates without a reload. */
  async function updateLicenseDoc(lic, patch) {
    const fb = await getFirebase();
    if (!fb) return false;
    try {
      const { doc, serverTimestamp, updateDoc } = await import("firebase/firestore");
      await updateDoc(doc(fb.db, "licenses", lic.id), {
        ...patch,
        updatedAt: serverTimestamp(),
      });
      setLicenses((list) =>
        list.map((l) => (l.id === lic.id ? { ...l, ...patch } : l))
      );
      return true;
    } catch {
      setNotice("লাইসেন্স আপডেট করা যায়নি — Firestore Rules দেখুন।");
      return false;
    }
  }

  async function revokeLicense(lic) {
    if (
      !window.confirm(
        `এই লাইসেন্স কি-টি বন্ধ (Revoke) করবেন? ${lic.email}-এর পিসিগুলোতে প্লাগইন লক হয়ে যাবে।`
      )
    )
      return;
    await updateLicenseDoc(lic, { status: "revoked" });
  }

  async function unrevokeLicense(lic) {
    await updateLicenseDoc(lic, { status: "active" });
  }

  /* Reset suspends ALL machines (records kept) — the buyer can
     re-activate with the same saved key once a seat is free. */
  async function resetActivations(lic) {
    if (
      !window.confirm(
        "সব পিসির অ্যাক্টিভেশন বন্ধ (Reset) করবেন? সিট খালি হবে — বায়ার একই কি দিয়ে আবার চালু করতে পারবে।"
      )
    )
      return;
    const cleared = (lic.activations || []).map((m) => ({
      ...m,
      status: "suspended",
    }));
    await updateLicenseDoc(lic, { activations: cleared });
  }

  /* Regenerate: a brand-new key, old key revoked at once — only
     one live key ever exists per order. */
  async function regenerateLicense(lic) {
    if (
      !window.confirm(
        "নতুন কি বানাবেন? পুরোনো কি-টি সাথে সাথে বন্ধ হয়ে যাবে — বায়ারকে নতুন কি-টি পাঠাতে হবে।"
      )
    )
      return;
    const fb = await getFirebase();
    if (!fb) return;
    try {
      const { doc, serverTimestamp, setDoc, updateDoc } = await import("firebase/firestore");
      const key = generateLicenseKey();
      const data = {
        key,
        email: lic.email,
        orderId: lic.orderId,
        /* Carry the source over — a regenerated free-download key
           must stay tagged "free-download", or the admin ফ্রি tag
           disappears AND /api/free-license dedupe stops recognising
           it, so the buyer could be minted a second free key. */
        source: lic.source || "",
        status: "active",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        activations: [],
      };
      await setDoc(doc(fb.db, "licenses", key), data);
      await updateDoc(doc(fb.db, "licenses", lic.id), {
        status: "revoked",
        updatedAt: serverTimestamp(),
      });
      const nowSeconds = { seconds: Math.floor(Date.now() / 1000) };
      setLicenses((list) => [
        { id: key, ...data, createdAt: nowSeconds, updatedAt: nowSeconds },
        ...list.map((l) =>
          l.id === lic.id ? { ...l, status: "revoked" } : l
        ),
      ]);
      setNotice(
        `নতুন কি বানানো হয়েছে: ${key} — পুরোনো কি বন্ধ করা হয়েছে। বায়ারকে নতুন কি-টি পাঠান।`
      );
    } catch {
      setNotice("নতুন কি বানানো যায়নি — Firestore Rules দেখুন।");
    }
  }

  async function setMachineStatus(lic, machineId, status) {
    const machines = (lic.activations || []).map((m) =>
      m.machineId === machineId ? { ...m, status } : m
    );
    await updateLicenseDoc(lic, { activations: machines });
  }

  async function toggleOrderStatus(order) {
    const next = order.status === "confirmed" ? "pending" : "confirmed";
    const fb = await getFirebase();
    if (!fb) return;
    try {
      const { doc, updateDoc } = await import("firebase/firestore");
      await updateDoc(doc(fb.db, "orders", order.id), { status: next });
      setOrders((list) =>
        list.map((o) => (o.id === order.id ? { ...o, status: next } : o))
      );
      /* Confirming also mints the buyer's license key — once per
         order, re-confirming reuses the existing key. The key is
         shown in the notice and in the Licenses tab, ready to copy
         into the WhatsApp/email delivery message. */
      let licenseNote = "";
      let mintedLic = null;
      if (next === "confirmed") {
        mintedLic = await ensureLicenseForOrder({ ...order, status: next });
        if (mintedLic) {
          licenseNote = ` লাইসেন্স কি: ${mintedLic.key} (Licenses ট্যাবে কপি করা যাবে)।`;
        }
      }
      /* Confirming sends the delivery email automatically — once per
         order — with the PDF invoice attached when it renders. If
         the PDF fails, the email still goes without it. */
      if (next === "confirmed" && !order.emailSent) {
        const pdf = await generateInvoicePdf({ ...order, status: next });
        /* Pass the key minted just above: the licenses state may
           not include it yet when the email goes out. */
        const result = await sendDeliveryEmail(
          { ...order, status: next },
          pdf,
          mintedLic?.key || ""
        );
        if (result.ok) {
          try {
            await updateDoc(doc(fb.db, "orders", order.id), { emailSent: true });
            setOrders((list) =>
              list.map((o) =>
                o.id === order.id ? { ...o, emailSent: true } : o
              )
            );
          } catch {
            // email went out; only the flag failed to save.
          }
          setNotice(
            result.attached
              ? `✓ ${order.email}-এ ডেলিভারি ইমেইল পাঠানো হয়েছে (ইনভয়েস PDF সংযুক্ত)।${licenseNote}`
              : `✓ ${order.email}-এ ডেলিভারি ইমেইল পাঠানো হয়েছে, কিন্তু ইনভয়েস PDF সংযুক্ত করা যায়নি — “ইনভয়েস” বাটন দিয়ে ম্যানুয়ালি পাঠান।${licenseNote}`
          );
        } else {
          const why =
            result.error === "resend-not-configured"
              ? "Resend চাবি Vercel-এ পাওয়া যায়নি — চাবিটা আবার যুক্ত করতে হবে।"
              : result.error === "unauthorized"
                ? "লগইন যাচাই হয়নি — লগআউট করে আবার লগইন করুন।"
                : result.error === "bad-link"
                  ? "প্রোডাক্টের ডাউনলোড লিংক ঠিক নয়।"
                  : result.error === "bad-email"
                    ? "ক্রেতার ইমেইল ঠিকানা ভুল।"
                    : result.error === "send-failed"
                      ? `Resend মেইলটি ফেরত দিয়েছে${result.detail ? ` — ${result.detail}` : ""}।`
                      : "অজানা কারণে পাঠানো যায়নি।";
          setNotice(
            `অর্ডার কনফার্মড হয়েছে, কিন্তু ইমেইল অটো-পাঠানো যায়নি — ${why} “ইমেইল কপি” দিয়ে ম্যানুয়ালি পাঠান।${licenseNote}`
          );
        }
      } else if (next === "confirmed" && licenseNote) {
        /* Email was already sent for this order — still surface the
           key so it can be copied into the manual message. */
        setNotice(`✓ অর্ডার কনফার্মড হয়েছে।${licenseNote}`);
      }
    } catch {
      setNotice("স্ট্যাটাস বদলানো যায়নি — Firestore Rules দেখুন।");
    }
  }

  /* Ask /api/send-delivery to email the download link + license key.
     Returns { ok, attached } — attached is true only when Resend
     accepted the send WITH the PDF invoice attached. `licenseKey`
     is the key minted just now at confirm time (React state may
     not have it yet); otherwise it is looked up from the Licenses
     tab state. Without the key the buyer cannot activate. */
  async function sendDeliveryEmail(order, pdf, licenseKey) {
    try {
      const fb = await getFirebase();
      const user = fb?.auth?.currentUser;
      if (!user) return { ok: false, attached: false };
      const { getIdToken } = await import("firebase/auth");
      /* Force a fresh token on every send click: a cached token can
         go stale (expired / revoked session) and Google's tokeninfo
         then returns no email/aud at all — which is exactly the
         "লগইন যাচাই হয়নি" failure seen in the logs. */
      const idToken = await user.getIdToken(true);
      const res = await fetch("/api/send-delivery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idToken,
          invoicePdfBase64: pdf?.base64 || null,
          invoiceFilename: pdf?.filename || null,
          order: {
            name: order.name,
            email: order.email,
            productName: order.productName,
            productSlug: order.productSlug,
            downloadLink: getDeliveryLink(order),
            /* Key only for a confirmed order (see deliveryMessage /
               buildEmailHtml) — a pending order never carries one,
               even if a license doc still exists from an earlier
               confirmation that was toggled back. */
            licenseKey:
              order.status === "confirmed"
                ? licenseKey ||
                  findLicenseForOrder(order.id)?.key ||
                  ""
                : "",
            amountBdt: order.amountBdt,
            trxId: order.trxId,
            dateStr: formatDate(order.createdAt),
          },
        }),
      });
      const data = await res.json().catch(() => ({}));
      return {
        ok: res.ok && data?.ok === true,
        attached: data?.attached === true,
        error: data?.error || null,
        detail: data?.detail || null,
      };
    } catch {
      return { ok: false, attached: false, error: "network", detail: null };
    }
  }

  /* ---- products tab ---- */
  function startNew() {
    setEditing("new");
    setForm(EMPTY_FORM);
    setSlugTouched(false);
    setNotice("");
  }

  function startEdit(p) {
    setEditing(p.id);
    setForm({
      ...EMPTY_FORM,
      ...p,
      priceBdt: typeof p.priceBdt === "number" ? p.priceBdt : 0,
      featuresText: (p.features || []).join("\n"),
      order: typeof p.order === "number" ? p.order : 99,
      published: p.published !== false,
    });
    setSlugTouched(true);
    setNotice("");
  }

  function bnDigits(s) {
    return String(s ?? "").replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);
  }

  function setField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function onNameChange(value) {
    setForm((f) => ({ ...f, name: value, slug: slugTouched ? f.slug : slugify(value) }));
  }

  async function saveProduct(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.slug.trim() || !form.downloadUrl.trim()) {
      setNotice("নাম, slug আর ডাউনলোড লিংক — তিনটিই দিতে হবে।");
      return;
    }
    setSaving(true);
    setNotice("");
    try {
      const fb = await getFirebase();
      if (!fb) throw new Error("no-firebase");
      const { collection, doc, addDoc, updateDoc, serverTimestamp } = await import("firebase/firestore");
      const priceBdt = Number(form.priceBdt) || 0;
      const data = {
        name: form.name.trim(),
        slug: form.slug.trim(),
        version: form.version.trim(),
        versionLine: form.version.trim(),
        tagline: form.tagline.trim(),
        description: form.description.trim(),
        priceBdt,
        isPaid: priceBdt > 0,
        priceText: priceBdt > 0 ? `৳${bnDigits(priceBdt)}` : "ফ্রি",
        badge: priceBdt > 0 ? `৳${bnDigits(priceBdt)}` : "ফ্রি",
        downloadUrl: form.downloadUrl.trim(),
        imageUrl: form.imageUrl.trim(),
        logoUrl: form.logoUrl.trim(),
        meta: form.meta.trim(),
        features: form.featuresText.split("\n").map((s) => s.trim()).filter(Boolean),
        order: Number(form.order) || 99,
        published: !!form.published,
        updatedAt: serverTimestamp(),
      };
      if (editing === "new") {
        await addDoc(collection(fb.db, "products"), { ...data, createdAt: serverTimestamp() });
        setNotice("প্রোডাক্ট যোগ হয়েছে — স্টোরে এখনই দেখা যাবে।");
      } else {
        await updateDoc(doc(fb.db, "products", editing), data);
        setNotice("প্রোডাক্ট আপডেট হয়েছে।");
      }
      setEditing(null);
      await loadData(fb.db);
    } catch {
      setNotice("সেভ করা যায়নি — ইন্টারনেট বা Firestore Rules দেখুন।");
    }
    setSaving(false);
  }

  async function deleteProduct(id, name) {
    if (!window.confirm(`"${name}" প্রোডাক্টটি মুছে ফেলবেন? স্টোর থেকে সরে যাবে।`)) return;
    const fb = await getFirebase();
    if (!fb) return;
    const { doc, deleteDoc } = await import("firebase/firestore");
    await deleteDoc(doc(fb.db, "products", id));
    setProducts((list) => list.filter((p) => p.id !== id));
  }

  async function seedCreativeShelf() {
    const fb = await getFirebase();
    if (!fb) return;
    try {
      const { collection, doc, addDoc, updateDoc, getDocs, query, where, limit, serverTimestamp } =
        await import("firebase/firestore");
      /* If Creative Shelf already exists, update it in place (price
         ৳৪৯, paid) instead of creating a duplicate. */
      const snap = await getDocs(
        query(
          collection(fb.db, "products"),
          where("slug", "==", BUILT_IN_PRODUCT.slug),
          limit(1)
        )
      );
      if (snap.empty) {
        await addDoc(collection(fb.db, "products"), {
          ...BUILT_IN_PRODUCT,
          createdAt: serverTimestamp(),
        });
        setNotice("Creative Shelf যোগ হয়েছে।");
      } else {
        await updateDoc(doc(fb.db, "products", snap.docs[0].id), {
          ...BUILT_IN_PRODUCT,
          updatedAt: serverTimestamp(),
        });
        setNotice("Creative Shelf আগেই ছিল — দাম (৳৪৯) সহ আপডেট করা হয়েছে।");
      }
      await loadData(fb.db);
    } catch {
      setNotice("সেভ করা যায়নি — Firestore Rules দেখুন।");
    }
  }

  /* ---- campaigns + personal offers tab ---- */
  const productOptions = products.length ? products : [BUILT_IN_PRODUCT];

  /* Price summary for the offers tab: what each product costs right
     now, and which live campaign (if any) is behind that price. */
  const priceSummary = useMemo(
    () =>
      productOptions.map((p) => {
        const base = typeof p.priceBdt === "number" ? p.priceBdt : 0;
        const eff = getEffectivePrice(p, campaigns);
        const livePromos = promos.filter(
          (x) => x.productSlug === p.slug && promoIsLive(x)
        );
        return { product: p, base, eff, livePromos };
      }),
    [productOptions, campaigns, promos]
  );

  /* Guided creator's live values: the selected product's base price,
     the value type this kind means, and the price the buyer will see. */
  const guidedBaseProduct =
    productOptions.find((p) => p.slug === guided.productSlug) || BUILT_IN_PRODUCT;
  const guidedBase =
    typeof guidedBaseProduct.priceBdt === "number" ? guidedBaseProduct.priceBdt : 0;
  const guidedValueType =
    guided.kind === "campaign-percent"
      ? "percent"
      : guided.kind === "campaign-free"
        ? "free"
        : guided.valueType;
  const guidedPreview = previewPriceText(guidedBase, guidedValueType, guided.percent);
  /* For personal offers the preview counts the valid emails pasted
     in the textarea, so the owner sees how many people get it. */
  const guidedBulkEmails =
    guided.kind === "offer"
      ? parseBulkEmails(guided.emails)
      : { valid: [], invalid: [] };
  const guidedPreviewNote =
    guided.kind === "offer"
      ? guidedBulkEmails.valid.length
        ? `${bnDigits(guidedBulkEmails.valid.length)}টি ইমেইল এই দামে পাবে — চেকআউটে ওই ইমেইল লিখলেই ছাড়টি আপনা-আপনি লাগবে।`
        : "ইমেইল লিখুন — এক লাইনে একটি করে, একসাথে অনেকগুলো দেওয়া যাবে।"
      : guided.kind === "promo"
        ? "ক্রেতা চেকআউটে প্রোমো কোড বসালে এই দাম পাবে।"
        : "ক্যাম্পেইন চালু থাকলে সব ক্রেতা এই দাম দেখবে।";

  /* "৳৪৯ → ৳২৯" line for one discount row. */
  function priceLineFor(item) {
    const p = productOptions.find((x) => x.slug === item.productSlug);
    const b = typeof p?.priceBdt === "number" ? p.priceBdt : 0;
    return `${formatPriceBdt(b)} → ${previewPriceText(b, item.type, item.percent)}`;
  }

  function startEditCampaign(c) {
    setEditingCampaign(c.id);
    setCampaignForm({
      title: c.title || "",
      productSlug: c.productSlug || "creative-shelf",
      type: c.type || "percent",
      percent: c.percent || 10,
      startsAt: toLocalInput(c.startsAt),
      endsAt: toLocalInput(c.endsAt),
      active: c.active !== false,
    });
    setNotice("");
  }

  function setCampaignField(key, value) {
    setCampaignForm((f) => ({ ...f, [key]: value }));
  }

  async function saveCampaign(e) {
    e.preventDefault();
    if (!campaignForm.title.trim() || !campaignForm.productSlug.trim()) {
      setNotice("ক্যাম্পেইনের শিরোনাম আর প্রোডাক্ট — দুটোই দিতে হবে।");
      return;
    }
    if (
      campaignForm.type === "percent" &&
      !(Number(campaignForm.percent) > 0 && Number(campaignForm.percent) <= 100)
    ) {
      setNotice("ছাড়ের শতাংশ ১ থেকে ১০০-এর মধ্যে দিন।");
      return;
    }
    setSavingCampaign(true);
    setNotice("");
    try {
      const fb = await getFirebase();
      if (!fb) throw new Error("no-firebase");
      const { collection, doc, addDoc, updateDoc, Timestamp, serverTimestamp } =
        await import("firebase/firestore");
      const data = {
        title: campaignForm.title.trim(),
        productSlug: campaignForm.productSlug.trim(),
        type: campaignForm.type,
        percent:
          campaignForm.type === "percent"
            ? Math.min(100, Math.max(1, Number(campaignForm.percent) || 0))
            : 0,
        startsAt: campaignForm.startsAt
          ? Timestamp.fromDate(new Date(campaignForm.startsAt))
          : null,
        endsAt: campaignForm.endsAt
          ? Timestamp.fromDate(new Date(campaignForm.endsAt))
          : null,
        active: !!campaignForm.active,
        updatedAt: serverTimestamp(),
      };
      if (editingCampaign === "new") {
        await addDoc(collection(fb.db, "campaigns"), {
          ...data,
          createdAt: serverTimestamp(),
        });
        setNotice("ক্যাম্পেইন যোগ হয়েছে — স্টোরে এখনই দেখা যাবে।");
      } else {
        await updateDoc(doc(fb.db, "campaigns", editingCampaign), data);
        setNotice("ক্যাম্পেইন আপডেট হয়েছে।");
      }
      setEditingCampaign(null);
      await loadData(fb.db);
    } catch {
      setNotice("সেভ করা যায়নি — ইন্টারনেট বা Firestore Rules দেখুন।");
    }
    setSavingCampaign(false);
  }

  async function toggleCampaign(c) {
    const fb = await getFirebase();
    if (!fb) return;
    try {
      const { doc, updateDoc } = await import("firebase/firestore");
      await updateDoc(doc(fb.db, "campaigns", c.id), { active: !c.active });
      setCampaigns((list) =>
        list.map((x) => (x.id === c.id ? { ...x, active: !c.active } : x))
      );
    } catch {
      setNotice("বদলানো যায়নি — Firestore Rules দেখুন।");
    }
  }

  async function deleteCampaign(id, title) {
    if (!window.confirm(`"${title}" ক্যাম্পেইনটি মুছে ফেলবেন?`)) return;
    const fb = await getFirebase();
    if (!fb) return;
    const { doc, deleteDoc } = await import("firebase/firestore");
    await deleteDoc(doc(fb.db, "campaigns", id));
    setCampaigns((list) => list.filter((c) => c.id !== id));
  }

  async function deleteOffer(id, email) {
    if (!window.confirm(`"${email}"-এর অফারটি মুছে ফেলবেন?`)) return;
    const fb = await getFirebase();
    if (!fb) return;
    const { doc, deleteDoc } = await import("firebase/firestore");
    await deleteDoc(doc(fb.db, "offers", id));
    setOffers((list) => list.filter((o) => o.id !== id));
  }

  /* ---- promo codes tab section ---- */
  function startEditPromo(p) {
    setEditingPromo(p.id);
    setPromoForm({
      code: p.code || "",
      productSlug: p.productSlug || "creative-shelf",
      type: p.type || "percent",
      percent: p.percent || 10,
      startsAt: toLocalInput(p.startsAt),
      endsAt: toLocalInput(p.endsAt),
      active: p.active !== false,
    });
    setNotice("");
  }

  function setPromoField(key, value) {
    setPromoForm((f) => ({ ...f, [key]: value }));
  }

  async function savePromo(e) {
    e.preventDefault();
    const code = normalisePromoCode(promoForm.code);
    if (!code) {
      setNotice("প্রোমো কোড লিখুন (যেমন: EID50)।");
      return;
    }
    if (!promoForm.productSlug.trim()) {
      setNotice("প্রোডাক্ট বেছে নিন।");
      return;
    }
    if (
      promoForm.type === "percent" &&
      !(Number(promoForm.percent) > 0 && Number(promoForm.percent) <= 100)
    ) {
      setNotice("ছাড়ের শতাংশ ১ থেকে ১০০-এর মধ্যে দিন।");
      return;
    }
    if (
      promos.some(
        (p) =>
          p.code === code &&
          p.productSlug === promoForm.productSlug.trim() &&
          p.id !== editingPromo
      )
    ) {
      setNotice("এই কোডটি এই প্রোডাক্টের জন্য আগেই আছে — অন্য কোড দিন।");
      return;
    }
    setSavingPromo(true);
    setNotice("");
    try {
      const fb = await getFirebase();
      if (!fb) throw new Error("no-firebase");
      const { collection, doc, addDoc, updateDoc, Timestamp, serverTimestamp } =
        await import("firebase/firestore");
      const data = {
        code,
        productSlug: promoForm.productSlug.trim(),
        type: promoForm.type,
        percent:
          promoForm.type === "percent"
            ? Math.min(100, Math.max(1, Number(promoForm.percent) || 0))
            : 0,
        startsAt: promoForm.startsAt
          ? Timestamp.fromDate(new Date(promoForm.startsAt))
          : null,
        endsAt: promoForm.endsAt
          ? Timestamp.fromDate(new Date(promoForm.endsAt))
          : null,
        active: !!promoForm.active,
        updatedAt: serverTimestamp(),
      };
      if (editingPromo === "new") {
        await addDoc(collection(fb.db, "promocodes"), {
          ...data,
          createdAt: serverTimestamp(),
        });
        setNotice(`প্রোমো কোড ${code} যোগ হয়েছে — চেকআউটে এখনই কাজ করবে।`);
      } else {
        await updateDoc(doc(fb.db, "promocodes", editingPromo), data);
        setNotice("প্রোমো কোড আপডেট হয়েছে।");
      }
      setEditingPromo(null);
      await loadData(fb.db);
    } catch {
      setNotice("সেভ করা যায়নি — ইন্টারনেট বা Firestore Rules দেখুন।");
    }
    setSavingPromo(false);
  }

  async function togglePromo(p) {
    const fb = await getFirebase();
    if (!fb) return;
    try {
      const { doc, updateDoc } = await import("firebase/firestore");
      await updateDoc(doc(fb.db, "promocodes", p.id), { active: !p.active });
      setPromos((list) =>
        list.map((x) => (x.id === p.id ? { ...x, active: !x.active } : x))
      );
    } catch {
      setNotice("বদলানো যায়নি — Firestore Rules দেখুন।");
    }
  }

  async function deletePromo(id, code) {
    if (!window.confirm(`"${code}" প্রোমো কোডটি মুছে ফেলবেন?`)) return;
    const fb = await getFirebase();
    if (!fb) return;
    const { doc, deleteDoc } = await import("firebase/firestore");
    await deleteDoc(doc(fb.db, "promocodes", id));
    setPromos((list) => list.filter((p) => p.id !== id));
  }

  async function copyPromoCode(p) {
    const ok = await copyText(p.code);
    if (ok) {
      setCopiedId(`promo-${p.id}`);
      window.setTimeout(
        () => setCopiedId((v) => (v === `promo-${p.id}` ? null : v)),
        1500
      );
    }
  }

  /* ---- guided offer creator ---- */
  function setGuidedField(key, value) {
    setGuided((f) => ({ ...f, [key]: value }));
  }

  /* One form for all four kinds — writes the exact same Firestore
     documents (same collections, same fields) as the three separate
     forms used to. No schema change. */
  async function saveGuided(e) {
    e.preventDefault();
    const kind = guided.kind;
    const productSlug = guided.productSlug.trim();
    const valueType =
      kind === "campaign-percent"
        ? "percent"
        : kind === "campaign-free"
          ? "free"
          : guided.valueType;
    if (!productSlug) {
      setNotice("প্রোডাক্ট বেছে নিন।");
      return;
    }
    if (kind.startsWith("campaign") && !guided.title.trim()) {
      setNotice("ক্যাম্পেইনের শিরোনাম দিন।");
      return;
    }
    if (
      valueType === "percent" &&
      !(Number(guided.percent) > 0 && Number(guided.percent) <= 100)
    ) {
      setNotice("ছাড়ের শতাংশ ১ থেকে ১০০-এর মধ্যে দিন।");
      return;
    }
    let code = "";
    if (kind === "promo") {
      code = normalisePromoCode(guided.code);
      if (!code) {
        setNotice("প্রোমো কোড লিখুন (যেমন: EID50)।");
        return;
      }
      if (
        promos.some((p) => p.code === code && p.productSlug === productSlug)
      ) {
        setNotice("এই কোডটি এই প্রোডাক্টের জন্য আগেই আছে — অন্য কোড দিন।");
        return;
      }
    }
    let bulkEmails = { valid: [], invalid: [] };
    if (kind === "offer") {
      bulkEmails = parseBulkEmails(guided.emails);
      if (!bulkEmails.valid.length) {
        setNotice("কমপক্ষে একটি সঠিক ইমেইল দিন — এক লাইনে একটি করে।");
        return;
      }
    }
    setSavingGuided(true);
    setNotice("");
    try {
      const fb = await getFirebase();
      if (!fb) throw new Error("no-firebase");
      const { collection, addDoc, Timestamp, serverTimestamp } = await import(
        "firebase/firestore"
      );
      const percent =
        valueType === "percent"
          ? Math.min(100, Math.max(1, Number(guided.percent) || 0))
          : 0;
      if (kind.startsWith("campaign")) {
        await addDoc(collection(fb.db, "campaigns"), {
          title: guided.title.trim(),
          productSlug,
          type: valueType,
          percent,
          startsAt: guided.startsAt
            ? Timestamp.fromDate(new Date(guided.startsAt))
            : null,
          endsAt: guided.endsAt
            ? Timestamp.fromDate(new Date(guided.endsAt))
            : null,
          active: !!guided.active,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setNotice(
          `ক্যাম্পেইন যোগ হয়েছে — ক্রেতা এখন দেখবে ${previewPriceText(guidedBase, valueType, percent)}।`
        );
      } else if (kind === "offer") {
        /* Bulk: one offer document per new email, with the same
           fields the single-email form used to write. Emails that
           already have an offer for this product are skipped, never
           overwritten; invalid ones are dropped and reported. */
        const existing = new Set(
          offers
            .filter((o) => o.productSlug === productSlug)
            .map((o) => (o.email || "").trim().toLowerCase())
        );
        const fresh = bulkEmails.valid.filter((e) => !existing.has(e));
        const skipped = bulkEmails.valid.length - fresh.length;
        await Promise.all(
          fresh.map((email) =>
            addDoc(collection(fb.db, "offers"), {
              email,
              productSlug,
              type: valueType,
              percent,
              note: guided.note.trim(),
              createdAt: serverTimestamp(),
            })
          )
        );
        const parts = [];
        if (fresh.length)
          parts.push(`${bnDigits(fresh.length)}টি ইমেইল যোগ হয়েছে`);
        if (skipped) parts.push(`${bnDigits(skipped)}টি আগেই ছিল`);
        if (bulkEmails.invalid.length)
          parts.push(
            `${bnDigits(bulkEmails.invalid.length)}টি ভুল ইমেইল বাদ গেছে`
          );
        setNotice(
          fresh.length
            ? `${parts.join(" · ")} — এই ইমেইলগুলো চেকআউটে লিখলেই ছাড়টি আপনা-আপনি লাগবে।`
            : "নতুন কিছু যোগ হয়নি — সবগুলো ইমেইল আগেই ছিল।"
        );
      } else {
        await addDoc(collection(fb.db, "promocodes"), {
          code,
          productSlug,
          type: valueType,
          percent,
          startsAt: guided.startsAt
            ? Timestamp.fromDate(new Date(guided.startsAt))
            : null,
          endsAt: guided.endsAt
            ? Timestamp.fromDate(new Date(guided.endsAt))
            : null,
          active: !!guided.active,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setNotice(`প্রোমো কোড ${code} যোগ হয়েছে — চেকআউটে এখনই কাজ করবে।`);
      }
      setGuided(freshGuidedForm());
      await loadData(fb.db);
    } catch {
      setNotice("সেভ করা যায়নি — ইন্টারনেট বা Firestore Rules দেখুন।");
    }
    setSavingGuided(false);
  }

  /* End a campaign / promo code right now — its end date becomes now,
     so the price goes back to normal immediately. */
  async function endNow(kind, item) {
    const label = kind === "campaigns" ? "ক্যাম্পেইনটি" : "প্রোমো কোডটি";
    if (
      !window.confirm(
        `${label} এখনই শেষ করবেন? দাম আগের মতো হয়ে যাবে।`
      )
    )
      return;
    const fb = await getFirebase();
    if (!fb) return;
    try {
      const { doc, updateDoc, Timestamp } = await import("firebase/firestore");
      await updateDoc(doc(fb.db, kind, item.id), { endsAt: Timestamp.now() });
      const patch = (list) =>
        list.map((x) =>
          x.id === item.id ? { ...x, endsAt: Date.now() } : x
        );
      if (kind === "campaigns") setCampaigns(patch);
      else setPromos(patch);
      setNotice("শেষ করে দেওয়া হয়েছে — দাম আগের মতো হয়ে যাবে।");
    } catch {
      setNotice("বদলানো যায়নি — Firestore Rules দেখুন।");
    }
  }

  /* Duplicate a campaign — as a switched-off copy, so nothing goes
     live by accident; switch it on when ready. */
  async function duplicateCampaign(c) {
    const fb = await getFirebase();
    if (!fb) return;
    try {
      const { collection, addDoc, Timestamp, serverTimestamp } = await import(
        "firebase/firestore"
      );
      await addDoc(collection(fb.db, "campaigns"), {
        title: `${c.title || "ক্যাম্পেইন"} (কপি)`,
        productSlug: c.productSlug,
        type: c.type,
        percent: c.percent,
        startsAt: c.startsAt ? Timestamp.fromMillis(c.startsAt) : null,
        endsAt: c.endsAt ? Timestamp.fromMillis(c.endsAt) : null,
        active: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setNotice("কপি তৈরি হয়েছে — বন্ধ অবস্থায় আছে, চালু করতে টগল চাপুন।");
      await loadData(fb.db);
    } catch {
      setNotice("কপি করা যায়নি — Firestore Rules দেখুন।");
    }
  }

  /* Duplicate a promo code — same value and dates, a free code
     (original + -2, -3, …) and switched off. Edit the code after. */
  async function duplicatePromo(p) {
    const fb = await getFirebase();
    if (!fb) return;
    try {
      const { collection, addDoc, Timestamp, serverTimestamp } = await import(
        "firebase/firestore"
      );
      let n = 2;
      let code = `${p.code}-${n}`;
      while (
        promos.some(
          (x) => x.code === code && x.productSlug === p.productSlug
        )
      ) {
        n += 1;
        code = `${p.code}-${n}`;
      }
      await addDoc(collection(fb.db, "promocodes"), {
        code,
        productSlug: p.productSlug,
        type: p.type,
        percent: p.percent,
        startsAt: p.startsAt ? Timestamp.fromMillis(p.startsAt) : null,
        endsAt: p.endsAt ? Timestamp.fromMillis(p.endsAt) : null,
        active: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setNotice(
        `কপি তৈরি হয়েছে (কোড: ${code}) — বন্ধ অবস্থায় আছে, কোড বদলে চালু করুন।`
      );
      await loadData(fb.db);
    } catch {
      setNotice("কপি করা যায়নি — Firestore Rules দেখুন।");
    }
  }

  /* Inline price edit from the summary — the same fields the
     Products tab writes (priceBdt / isPaid / priceText / badge). */
  async function savePriceInline(product, value) {
    const price = Math.max(0, Math.floor(Number(value) || 0));
    const fb = await getFirebase();
    if (!fb) return;
    setSavingPrice(product.slug);
    try {
      const { doc, updateDoc, serverTimestamp } = await import(
        "firebase/firestore"
      );
      await updateDoc(doc(fb.db, "products", product.id), {
        priceBdt: price,
        isPaid: price > 0,
        priceText: price > 0 ? `৳${bnDigits(price)}` : "ফ্রি",
        badge: price > 0 ? `৳${bnDigits(price)}` : "ফ্রি",
        updatedAt: serverTimestamp(),
      });
      setNotice(
        `${product.name}-এর দাম ${price > 0 ? `৳${price}` : "ফ্রি"} করা হয়েছে।`
      );
      await loadData(fb.db);
    } catch {
      setNotice("দাম বদলানো যায়নি — Firestore Rules দেখুন।");
    }
    setSavingPrice(null);
  }

  const latest = emails.length ? emails[0] : null;

  return (
    <>
      <SiteHeader />
      <main className="admin-page">
        <div className="wrap">
          {status === "checking" && <p className="section-sub">লোড হচ্ছে…</p>}

          {status === "no-config" && (
            <div className="admin-note panel">
              <h1>Firebase এখনো যুক্ত হয়নি</h1>
              <p>
                অ্যাডমিন প্যানেল চালু করতে Firebase প্রজেক্ট যুক্ত করতে হবে।
                এটা শুধু আপনাকেই করতে হবে — ধাপগুলো রেপোতে{" "}
                <code>FIREBASE-SETUP-BN.md</code> ফাইলে বাংলায় লেখা আছে।
              </p>
              <ol>
                <li>console.firebase.google.com-এ গিয়ে “Creative Tools” প্রজেক্ট বানান।</li>
                <li>Firestore Database চালু করুন (production mode)।</li>
                <li>Authentication-এ Email/Password চালু করে আপনার অ্যাকাউন্ট যোগ করুন।</li>
                <li>ওয়েব অ্যাপের কনফিগ Vercel-এ ৬টি Environment Variable হিসেবে বসান, তারপর Redeploy করুন।</li>
                <li>Firestore Rules-এ <code>firestore.rules</code> ফাইলের নিয়ম বসান।</li>
              </ol>
              <p>সব হয়ে গেলে এই পেজটি আবার খুলুন — লগইন ফর্ম দেখা যাবে।</p>
            </div>
          )}

          {status === "login" && (
            <div className="admin-login panel">
              <h1>অ্যাডমিন লগইন</h1>
              <p>শুধু স্টোরের অ্যাডমিন লগইন করতে পারবেন।</p>
              <form className="admin-login-form" onSubmit={handleLogin} noValidate>
                <label className="field">
                  <span>ইমেইল</span>
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    autoComplete="off"
                  />
                </label>
                <label className="field">
                  <span>পাসওয়ার্ড</span>
                  <span className="field-with-eye">
                    <input
                      type={showLoginPass ? "text" : "password"}
                      value={loginPass}
                      onChange={(e) => setLoginPass(e.target.value)}
                      autoComplete="off"
                    />
                    <button
                      type="button"
                      className="field-eye"
                      onClick={() => setShowLoginPass((v) => !v)}
                      aria-label={showLoginPass ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}
                      aria-pressed={showLoginPass}
                    >
                      {showLoginPass ? <IconEyeOff /> : <IconEye />}
                    </button>
                  </span>
                </label>
                {loginError && <p className="form-error">{loginError}</p>}
                <button className="btn" type="submit" style={{ marginTop: 16 }}>
                  লগইন
                </button>
              </form>
            </div>
          )}

          {status === "ready" && (
            <>
              <div className="admin-head">
                <div>
                  <p className="kicker">Admin</p>
                  <h1>অ্যাডমিন প্যানেল</h1>
                  <p className="section-sub" style={{ margin: 0 }}>
                    লগইন: {userEmail} · <a href="/">স্টোর দেখুন →</a>
                  </p>
                </div>
                <button className="btn btn-ghost" type="button" onClick={handleSignOut}>
                  সাইন আউট
                </button>
              </div>

              {/* STATS */}
              <div className="admin-stats">
                <div className="admin-stat">
                  <b>{emails.length}</b>
                  <span>মোট ইমেইল</span>
                </div>
                <div className="admin-stat">
                  <b>{products.length}</b>
                  <span>মোট প্রোডাক্ট</span>
                </div>
                <div className="admin-stat">
                  <b>{orders.length}</b>
                  <span>মোট অর্ডার</span>
                </div>
                <div className="admin-stat">
                  <b>{latest ? formatDate(latest.createdAt).split(" ").slice(0, 3).join(" ") : "—"}</b>
                  <span>সর্বশেষ ডাউনলোড</span>
                </div>
              </div>

              {/* TABS */}
              <div className="admin-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "emails"}
                  className={tab === "emails" ? "active" : ""}
                  onClick={() => setTab("emails")}
                >
                  ইমেইল ({emails.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "products"}
                  className={tab === "products" ? "active" : ""}
                  onClick={() => setTab("products")}
                >
                  প্রোডাক্ট ({products.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "orders"}
                  className={tab === "orders" ? "active" : ""}
                  onClick={() => setTab("orders")}
                >
                  অর্ডার ({orders.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "licenses"}
                  className={tab === "licenses" ? "active" : ""}
                  onClick={() => setTab("licenses")}
                >
                  লাইসেন্স ({licenses.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "campaigns"}
                  className={tab === "campaigns" ? "active" : ""}
                  onClick={() => setTab("campaigns")}
                >
                  অফার ({campaigns.length + offers.length + promos.length})
                </button>
              </div>

              {notice && <p className="admin-notice">{notice}</p>}
              {dataLoading && <p className="section-sub">ডেটা লোড হচ্ছে…</p>}

              {/* EMAILS TAB — Google-Sheets-style report */}
              {tab === "emails" && (
                <section>
                  <div className="admin-toolbar">
                    <input
                      className="admin-search"
                      type="search"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="ইমেইল বা প্রোডাক্ট দিয়ে খুঁজুন…"
                      aria-label="ইমেইল খুঁজুন"
                    />
                    <input
                      className="admin-search"
                      type="email"
                      value={mintEmail}
                      onChange={(e) => setMintEmail(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          mintTypedEmail();
                        }
                      }}
                      placeholder="যেকোনো ইমেইলে ফ্রি কী বানান…"
                      aria-label="ফ্রি কী বানানোর ইমেইল"
                    />
                    <button
                      className="btn"
                      type="button"
                      disabled={!mintEmail.trim()}
                      onClick={mintTypedEmail}
                    >
                      ফ্রি কী বানান
                    </button>
                    <button className="btn" type="button" onClick={copyAll} disabled={!filteredEmails.length}>
                      সব কপি করো ({filteredEmails.length})
                    </button>
                    <button className="btn btn-ghost" type="button" onClick={downloadCsv} disabled={!filteredEmails.length}>
                      CSV ডাউনলোড
                    </button>
                  </div>
                  {copiedAll && <p className="admin-ok">{copiedAll}</p>}
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th style={{ width: 48 }}>#</th>
                          <th>ইমেইল</th>
                          <th>প্রোডাক্ট</th>
                          <th>উৎস</th>
                          <th>তারিখ</th>
                          <th style={{ width: 120 }}>কপি / মুছুন</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredEmails.map((e, i) => (
                          <tr key={e.id}>
                            <td>{i + 1}</td>
                            <td className="admin-email">{e.email}</td>
                            <td>{e.productName || e.productSlug || "—"}</td>
                            <td>
                              <span className="source-badge">
                                {downloadSourceLabel(e.source)}
                              </span>
                            </td>
                            <td>{formatDate(e.createdAt)}</td>
                            <td>
                              <button
                                className="copy-btn"
                                type="button"
                                onClick={() => copyOne(e.email, e.id)}
                              >
                                {copiedId === e.id ? "✓ কপি হয়েছে" : "কপি"}
                              </button>{" "}
                              <button
                                className="copy-btn"
                                type="button"
                                onClick={() => mintFreeLicense(e.email)}
                                title="এই ইমেইলের জন্য ফ্রি লাইসেন্স কী বানান (আগে বানানো থাকলে সেটাই দেখাবে)"
                              >
                                ফ্রি কী
                              </button>{" "}
                              <button
                                className="copy-btn danger"
                                type="button"
                                onClick={() => deleteEmail(e.id)}
                                aria-label={`${e.email} মুছুন`}
                              >
                                মুছুন
                              </button>
                            </td>
                          </tr>
                        ))}
                        {!filteredEmails.length && (
                          <tr>
                            <td colSpan={6} className="admin-empty">
                              {emails.length === 0
                                ? "এখনো কেউ ফ্রি ডাউনলোডের জন্য ইমেইল দেয়নি। এই তালিকায় শুধু ফ্রি প্রোডাক্ট ডাউনলোডের জন্য দেওয়া ইমেইল জমা হয় — Creative Shelf এখন পেইড (৳৪৯), তাই ক্রেতাদের ইমেইল অর্ডার ট্যাবে থাকে।"
                                : "খুঁজে কিছু পাওয়া যায়নি।"}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  <p className="fineprint">
                    “সব কপি করো” চাপলে সব ইমেইল কমা দিয়ে একসাথে কপি হয় — Gmail-এ
                    BCC-তে বসিয়ে সবাইকে একসাথে মেইল করতে পারবেন।
                  </p>
                </section>
              )}

              {/* PRODUCTS TAB */}
              {tab === "products" && (
                <section>
                  <div className="admin-toolbar">
                    {!products.some((p) => p.slug === "creative-shelf") ? (
                      <button className="btn" type="button" onClick={seedCreativeShelf}>
                        Creative Shelf যোগ করো
                      </button>
                    ) : (
                      <button className="btn" type="button" onClick={seedCreativeShelf}>
                        Creative Shelf আপডেট করো (৳৪৯)
                      </button>
                    )}
                    <button className="btn btn-ghost" type="button" onClick={startNew}>
                      + নতুন প্রোডাক্ট
                    </button>
                  </div>

                  <div className="admin-products-list">
                    {products.map((p) => (
                      <div className="admin-product-row" key={p.id}>
                        <div>
                          <b>{p.name}</b>{" "}
                          <span className="product-version">
                            {p.version || ""} · /plugins/{p.slug}
                          </span>
                          <span className={p.published === false ? "badge-draft" : "badge-published"}>
                            {p.published === false ? "ড্রাফট" : "পাবলিশড"}
                          </span>
                          <p className="product-meta" style={{ margin: "4px 0 0" }}>
                            {p.tagline || p.description || ""}
                          </p>
                        </div>
                        <div className="admin-row-actions">
                          <a className="copy-btn" href={`/plugins/${p.slug}`} target="_blank" rel="noreferrer">
                            দেখুন
                          </a>{" "}
                          <button className="copy-btn" type="button" onClick={() => startEdit(p)}>
                            এডিট
                          </button>{" "}
                          <button
                            className="copy-btn danger"
                            type="button"
                            onClick={() => deleteProduct(p.id, p.name)}
                          >
                            মুছুন
                          </button>
                        </div>
                      </div>
                    ))}
                    {!products.length && (
                      <p className="admin-empty">
                        এখনো কোনো প্রোডাক্ট নেই — “Creative Shelf যোগ করো” চাপুন, বা নতুন
                        প্রোডাক্ট যোগ করুন।
                      </p>
                    )}
                  </div>

                  {editing && (
                    <form className="admin-form panel" onSubmit={saveProduct}>
                      <h3>{editing === "new" ? "নতুন প্রোডাক্ট" : "প্রোডাক্ট এডিট"}</h3>
                      <div className="admin-form-grid">
                        <label className="field">
                          <span>নাম *</span>
                          <input
                            value={form.name}
                            onChange={(e) => onNameChange(e.target.value)}
                            placeholder="যেমন: Creative Shelf"
                          />
                        </label>
                        <label className="field">
                          <span>slug * (লিংক: /plugins/এই-নাম)</span>
                          <input
                            value={form.slug}
                            onChange={(e) => {
                              setSlugTouched(true);
                              setField("slug", slugify(e.target.value));
                            }}
                            placeholder="creative-shelf"
                          />
                        </label>
                        <label className="field">
                          <span>ভার্সন</span>
                          <input
                            value={form.version}
                            onChange={(e) => setField("version", e.target.value)}
                            placeholder="V1.1.3"
                          />
                        </label>
                        <label className="field">
                          <span>দাম (টাকা — ০ মানে ফ্রি)</span>
                          <input
                            type="number"
                            min="0"
                            value={form.priceBdt ?? 0}
                            onChange={(e) => setField("priceBdt", e.target.value)}
                            placeholder="0"
                          />
                        </label>
                        <label className="field field-wide">
                          <span>ট্যাগলাইন (হেডলাইন)</span>
                          <input
                            value={form.tagline}
                            onChange={(e) => setField("tagline", e.target.value)}
                            placeholder="SFX, বি-রোল, অ্যাসেট আর নোট — সব এক শেলফে"
                          />
                        </label>
                        <label className="field field-wide">
                          <span>বিবরণ</span>
                          <textarea
                            rows={3}
                            value={form.description}
                            onChange={(e) => setField("description", e.target.value)}
                            placeholder="প্রোডাক্টটি কী করে, সংক্ষেপে লিখুন"
                          />
                        </label>
                        <label className="field field-wide">
                          <span>ডাউনলোড লিংক *</span>
                          <input
                            value={form.downloadUrl}
                            onChange={(e) => setField("downloadUrl", e.target.value)}
                            placeholder="https://github.com/…/releases/download/…/file.zip"
                          />
                        </label>
                        <label className="field">
                          <span>ছবির লিংক (কার্ড/হিরো)</span>
                          <input
                            value={form.imageUrl}
                            onChange={(e) => setField("imageUrl", e.target.value)}
                            placeholder="/images/hero-panel.jpg"
                          />
                        </label>
                        <label className="field">
                          <span>লোগোর লিংক</span>
                          <input
                            value={form.logoUrl}
                            onChange={(e) => setField("logoUrl", e.target.value)}
                            placeholder="/creative-shelf-logo.png"
                          />
                        </label>
                        <label className="field">
                          <span>নিচের লাইন (যেমন: Windows 10 / 11)</span>
                          <input
                            value={form.meta}
                            onChange={(e) => setField("meta", e.target.value)}
                            placeholder="Windows 10 / 11 · অ্যাকাউন্ট লাগে না"
                          />
                        </label>
                        <label className="field">
                          <span>সাজানোর নম্বর (কম = আগে)</span>
                          <input
                            type="number"
                            value={form.order}
                            onChange={(e) => setField("order", e.target.value)}
                          />
                        </label>
                        <label className="field field-wide">
                          <span>ফিচার (প্রতি লাইনে একটি)</span>
                          <textarea
                            rows={4}
                            value={form.featuresText}
                            onChange={(e) => setField("featuresText", e.target.value)}
                            placeholder={"SFX লাইব্রেরি\nV-Roll কালেকশন\nCreative Notes"}
                          />
                        </label>
                        <label className="field field-check">
                          <input
                            type="checkbox"
                            checked={form.published}
                            onChange={(e) => setField("published", e.target.checked)}
                          />
                          <span>পাবলিশড (টিক না দিলে স্টোরে দেখাবে না)</span>
                        </label>
                      </div>
                      <div className="admin-form-actions">
                        <button className="btn" type="submit" disabled={saving}>
                          {saving ? "সেভ হচ্ছে…" : editing === "new" ? "প্রোডাক্ট যোগ করুন" : "সেভ করুন"}
                        </button>
                        <button
                          className="btn btn-ghost"
                          type="button"
                          onClick={() => setEditing(null)}
                        >
                          বাতিল
                        </button>
                      </div>
                    </form>
                  )}
                </section>
              )}

              {/* ORDERS TAB — paid bKash orders */}
              {tab === "orders" && (
                <section>
                  <div className="admin-toolbar">
                    <input
                      className="admin-search"
                      type="search"
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      placeholder="নাম, মোবাইল, ইমেইল বা TrxID দিয়ে খুঁজুন…"
                      aria-label="অর্ডার খুঁজুন"
                    />
                    {orderSearch && (
                      <button
                        className="btn btn-ghost"
                        type="button"
                        onClick={() => setOrderSearch("")}
                        aria-label="খোঁজা মুছুন"
                      >
                        ✕ মুছুন
                      </button>
                    )}
                    <button className="btn" type="button" onClick={copyAllOrders} disabled={!filteredOrders.length}>
                      সব ইমেইল কপি করো ({filteredOrders.length})
                    </button>
                    <button className="btn btn-ghost" type="button" onClick={downloadOrdersCsv} disabled={!filteredOrders.length}>
                      CSV ডাউনলোড
                    </button>
                  </div>
                  {orderSearch.trim() && (
                    <p className="admin-search-count">
                      “{orderSearch.trim()}” খুঁজে {filteredOrders.length}টি অর্ডার পাওয়া গেছে
                    </p>
                  )}
                  {copiedOrdersAll && <p className="admin-ok">{copiedOrdersAll}</p>}
                  {emailPreview && (
                    <div
                      className="panel"
                      style={{ margin: "0 0 16px", padding: 16 }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: 12,
                          marginBottom: 12,
                          flexWrap: "wrap",
                        }}
                      >
                        <b>
                          ইমেইল প্রিভিউ — {emailPreview.name || emailPreview.email}
                        </b>
                        <span style={{ display: "flex", gap: 8 }}>
                          <button
                            className="copy-btn"
                            type="button"
                            onClick={() => copyEmailTemplate(emailPreview)}
                          >
                            {copiedId === `email-${emailPreview.id}`
                              ? "✓ কপি হয়েছে"
                              : "ইমেইল কপি"}
                          </button>
                          <button
                            className="copy-btn"
                            type="button"
                            onClick={() => setEmailPreview(null)}
                          >
                            বন্ধ করুন
                          </button>
                        </span>
                      </div>
                      <div
                        style={{
                          border: "1px solid var(--border)",
                          borderRadius: 10,
                          overflow: "hidden",
                        }}
                        dangerouslySetInnerHTML={{
                          __html: buildEmailHtml(emailPreview).html,
                        }}
                      />
                    </div>
                  )}
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th style={{ width: 48 }}>#</th>
                          <th>নাম</th>
                          <th>মোবাইল</th>
                          <th>ইমেইল</th>
                          <th>TrxID</th>
                          <th>প্রোডাক্ট</th>
                          <th>টাকা</th>
                          <th>তারিখ</th>
                          <th>স্ট্যাটাস</th>
                          <th style={{ width: 120 }}>ডেলিভারি</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredOrders.map((o, i) => (
                          <tr key={o.id}>
                            <td>{i + 1}</td>
                            <td>{o.name || "—"}</td>
                            <td>
                              {/^01[3-9]\d{8}$/.test((o.phone || "").replace(/[\s-]/g, "")) ? (
                                <>
                                  <a
                                    href={`https://wa.me/88${(o.phone || "").replace(/[\s-]/g, "")}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title="WhatsApp-এ মেসেজ পাঠান"
                                  >
                                    {o.phone}
                                  </a>{" "}
                                  <button
                                    className="copy-btn"
                                    type="button"
                                    onClick={() => copyOne(o.phone, `phone-${o.id}`)}
                                    title="নম্বরটি কপি করুন"
                                  >
                                    {copiedId === `phone-${o.id}` ? "✓ কপি হয়েছে" : "কপি"}
                                  </button>
                                </>
                              ) : (
                                o.phone || "—"
                              )}
                            </td>
                            <td className="admin-email">
                              {o.email ? (
                                <>
                                  <a href={`mailto:${o.email}`}>{o.email}</a>{" "}
                                  <button
                                    className="copy-btn"
                                    type="button"
                                    onClick={() => copyOne(o.email, `mail-${o.id}`)}
                                    title="ইমেইলটি কপি করুন"
                                  >
                                    {copiedId === `mail-${o.id}` ? "✓ কপি হয়েছে" : "কপি"}
                                  </button>
                                </>
                              ) : (
                                "—"
                              )}
                            </td>
                            <td>{o.trxId || "—"}</td>
                            <td>{o.productName || o.productSlug || "—"}</td>
                            <td>{typeof o.amountBdt === "number" ? `৳${o.amountBdt}` : "—"}</td>
                            <td>{formatDate(o.createdAt)}</td>
                            <td>
                              <button
                                className="copy-btn"
                                type="button"
                                onClick={() => toggleOrderStatus(o)}
                                title="স্ট্যাটাস বদলাতে চাপ দিন"
                              >
                                {o.status === "confirmed" ? "✓ কনফার্মড" : "পেন্ডিং"}
                              </button>
                              {o.emailSent && (
                                <div style={{ fontSize: 12, color: "var(--mint)", marginTop: 4 }}>
                                  ✉ ইমেইল পাঠানো হয়েছে
                                </div>
                              )}
                              {(() => {
                                const lic = findLicenseForOrder(o.id);
                                if (lic) {
                                  return (
                                    <div style={{ fontSize: 12, marginTop: 4 }}>
                                      <IconKey /> <code>{lic.key}</code>{" "}
                                      <button
                                        className="copy-btn"
                                        type="button"
                                        onClick={() => copyLicenseKey(lic)}
                                        title="লাইসেন্স কি কপি করুন — WhatsApp/ইমেইলে বায়ারকে পাঠান"
                                      >
                                        {copiedId === `lic-${lic.id}` ? "✓ কপি হয়েছে" : "কি কপি"}
                                      </button>
                                    </div>
                                  );
                                }
                                if (o.status === "confirmed") {
                                  return (
                                    <div style={{ marginTop: 4 }}>
                                      <button
                                        className="copy-btn"
                                        type="button"
                                        onClick={async () => {
                                          const made = await ensureLicenseForOrder(o);
                                          if (made)
                                            setNotice(
                                              `লাইসেন্স কি বানানো হয়েছে: ${made.key}`
                                            );
                                        }}
                                        title="এই অর্ডারের জন্য লাইসেন্স কি বানান (আগে কনফার্ম করা অর্ডারের জন্য)"
                                      >
                                        কি বানান
                                      </button>
                                    </div>
                                  );
                                }
                                return null;
                              })()}
                            </td>
                            <td>
                              <button
                                className="copy-btn"
                                type="button"
                                onClick={() => copyOne(o.email, `order-${o.id}`)}
                              >
                                {copiedId === `order-${o.id}` ? "✓ কপি হয়েছে" : "কপি"}
                              </button>{" "}
                              <button
                                className="copy-btn"
                                type="button"
                                onClick={() => copyDeliveryMessage(o)}
                                title="WhatsApp-এ পাঠানোর মতো তৈরি মেসেজ কপি করুন"
                              >
                                {copiedId === `msg-${o.id}` ? "✓ কপি হয়েছে" : "WhatsApp কপি"}
                              </button>{" "}
                              {buyerWhatsAppLink(o) && (
                                <a
                                  className="copy-btn"
                                  href={buyerWhatsAppLink(o)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="WhatsApp খুলবে, মেসেজ লেখা থাকবে — Send চাপলেই যাবে"
                                >
                                  WhatsApp পাঠান
                                </a>
                              )}{" "}
                              <button
                                className="copy-btn"
                                type="button"
                                onClick={() => copyEmailTemplate(o)}
                                title="সুন্দর ডিজাইনসহ ইমেইল কপি করুন — Gmail-এ বসালে ডিজাইনসহ যাবে"
                              >
                                {copiedId === `email-${o.id}` ? "✓ কপি হয়েছে" : "ইমেইল কপি"}
                              </button>{" "}
                              <button
                                className="copy-btn"
                                type="button"
                                onClick={() => handleSendEmail(o)}
                                title="ডেলিভারি ইমেইল এখনই পাঠান (Resend চাবি লাগবে)"
                              >
                                {o.emailSent ? "✓ ইমেইল পাঠানো" : "ইমেইল পাঠান"}
                              </button>{" "}
                              <a
                                className="copy-btn"
                                href={mailToLink(o)}
                                title="Gmail খুলবে, মেসেজ লেখা থাকবে — Send চাপলেই যাবে (সাদা লেখা, ডিজাইন ছাড়া)"
                              >
                                ইমেইল খুলুন
                              </a>{" "}
                              <button
                                className="copy-btn"
                                type="button"
                                onClick={() => setEmailPreview(o)}
                                title="ইমেইলটা কেমন দেখাবে, আগে দেখে নিন"
                              >
                                প্রিভিউ
                              </button>{" "}
                              {o.status === "confirmed" && (
                                <button
                                  className="copy-btn"
                                  type="button"
                                  onClick={() => openInvoice(o)}
                                  title="PDF ইনভয়েস খুলুন — প্রিন্ট করে PDF সেভ করে ইমেইলের সাথে পাঠান"
                                >
                                  ইনভয়েস
                                </button>
                              )}{" "}
                              <button
                                className="copy-btn danger"
                                type="button"
                                onClick={() => deleteOrder(o.id)}
                                aria-label={`${o.name || o.email} অর্ডার মুছুন`}
                              >
                                মুছুন
                              </button>
                            </td>
                          </tr>
                        ))}
                        {!filteredOrders.length && (
                          <tr>
                            <td colSpan={10} className="admin-empty">
                              {orders.length === 0
                                ? "এখনো কোনো অর্ডার আসেনি — প্রথম অর্ডার এখানে দেখা যাবে।"
                                : "খুঁজে কিছু পাওয়া যায়নি।"}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  <HelpCollapse>
                    <p className="fineprint">
                      TrxID যাচাই করে স্ট্যাটাস চেপে “কনফার্মড” করে দিন — তাতে
                      কোন অর্ডার শেষ হয়েছে, দেখা যাবে। কনফার্ম করলেই ক্রেতার
                      লাইসেন্স কি আপনা-আপনি বানবে — স্ট্যাটাসের নিচে আর
                      Licenses ট্যাবে দেখা যাবে; “কি কপি” চেপে WhatsApp/ইমেইল
                      মেসেজে বসিয়ে বায়ারকে পাঠিয়ে দিন (“WhatsApp কপি” চাপলে
                      কি-সহ তৈরি মেসেজ কপি হয়)। কনফার্ম করলেই ডেলিভারি
                      ইমেইল আপনা-আপনি চলে যাবে (Resend চাবি বসানো থাকলে)।
                      “WhatsApp পাঠান” চাপলে WhatsApp খুলবে আর মেসেজ লেখা
                      থাকবে — Send চাপলেই যাবে (WhatsApp-এ পুরোপুরি অটো-পাঠানো
                      যায় না — পেইড Business API লাগে)। “ইমেইল পাঠান” চাপলে
                      ইমেইল এখনই পাঠানো যাবে, ইনভয়েস PDF আপনা-আপনি সাথে
                      যাবে; Resend-এর দিনে ১০০টা লিমিট শেষ
                      হয়ে গেলে বা মেসেজ পাঠানোর আগে দেখে নিতে চাইলে
                      “ইমেইল খুলুন” চাপুন — Gmail খুলবে আর মেসেজ লেখা
                      থাকবে, Send চাপলেই যাবে (এটায় ডিজাইন থাকে না, শুধু
                      লেখা; ডিজাইনসহ পাঠাতে “ইমেইল কপি” দিয়ে Gmail-এ
                      বসান)। “প্রিভিউ” চাপলে পাঠানোর আগে
                      ইমেইলটা কেমন দেখাবে, দেখে নিতে পারবেন। অর্ডার
                      “কনফার্মড” করার পর “ইনভয়েস” বাটন আসবে — চাপলে PDF
                      ইনভয়েস খুলবে, প্রিন্ট করে PDF সেভ করে ইমেইলের সাথে
                      ম্যানুয়ালি পাঠিয়ে দিতে পারবেন (অটো-ইমেইলে PDF না
                      গেলে এই বাটনই ভরসা)।
                    </p>
                  </HelpCollapse>
                </section>
              )}

              {/* LICENSES TAB — license keys + per-machine activations */}
              {tab === "licenses" && (
                <section>
                  <div className="admin-toolbar">
                    <input
                      className="admin-search"
                      type="search"
                      value={licenseSearch}
                      onChange={(e) => setLicenseSearch(e.target.value)}
                      placeholder="ইমেইল বা কি দিয়ে খুঁজুন…"
                      aria-label="লাইসেন্স খুঁজুন"
                    />
                    {licenseSearch && (
                      <button
                        className="btn btn-ghost"
                        type="button"
                        onClick={() => setLicenseSearch("")}
                        aria-label="খোঁজা মুছুন"
                      >
                        ✕ মুছুন
                      </button>
                    )}
                  </div>
                  {licenseSearch.trim() && (
                    <p className="admin-search-count">
                      “{licenseSearch.trim()}” খুঁজে {filteredLicenses.length}টি লাইসেন্স পাওয়া গেছে
                    </p>
                  )}
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th style={{ width: 48 }}>#</th>
                          <th>ইমেইল</th>
                          <th>লাইসেন্স কি</th>
                          <th>স্ট্যাটাস</th>
                          <th>সিট</th>
                          <th>তৈরির তারিখ</th>
                          <th style={{ width: 220 }}>অ্যাকশন</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredLicenses.map((lic, i) => (
                          <Fragment key={lic.id}>
                            <tr>
                              <td>{i + 1}</td>
                              <td className="admin-email">
                                {lic.email || "—"}
                                {lic.source === "free-download" && (
                                  <span className="source-badge" style={{ marginLeft: 6 }}>
                                    ফ্রি
                                  </span>
                                )}
                              </td>
                              <td>
                                <code>{lic.key}</code>{" "}
                                <button
                                  className="copy-btn"
                                  type="button"
                                  onClick={() => copyLicenseKey(lic)}
                                  title="লাইসেন্স কি কপি করুন"
                                >
                                  {copiedId === `lic-${lic.id}` ? "✓ কপি হয়েছে" : "কপি"}
                                </button>
                              </td>
                              <td>
                                {lic.status === "revoked" ? (
                                  <span className="badge-draft">বন্ধ (Revoked)</span>
                                ) : (
                                  <span className="badge-published">চালু</span>
                                )}
                              </td>
                              <td>
                                {activeSeats(lic)}/{LICENSE_SEATS}
                              </td>
                              <td>{formatDate(lic.createdAt)}</td>
                              <td>
                                {lic.status === "revoked" ? (
                                  <button
                                    className="copy-btn"
                                    type="button"
                                    onClick={() => unrevokeLicense(lic)}
                                    title="কি-টি আবার চালু করুন"
                                  >
                                    আবার চালু
                                  </button>
                                ) : (
                                  <button
                                    className="copy-btn danger"
                                    type="button"
                                    onClick={() => revokeLicense(lic)}
                                    title="কি-টি বন্ধ করুন — বায়ারের পিসিগুলোতে প্লাগইন লক হবে"
                                  >
                                    Revoke
                                  </button>
                                )}{" "}
                                <button
                                  className="copy-btn"
                                  type="button"
                                  onClick={() => resetActivations(lic)}
                                  title="সব পিসির অ্যাক্টিভেশন বন্ধ করুন (সিট খালি হবে, রেকর্ড থাকবে)"
                                >
                                  Reset
                                </button>{" "}
                                <button
                                  className="copy-btn"
                                  type="button"
                                  onClick={() => regenerateLicense(lic)}
                                  title="নতুন কি বানান — পুরোনো কি সাথে সাথে বন্ধ হবে"
                                >
                                  নতুন কি
                                </button>
                              </td>
                            </tr>
                            <tr>
                              <td />
                              <td colSpan={6} style={{ paddingTop: 4, paddingBottom: 16 }}>
                                {(lic.activations || []).length === 0 ? (
                                  <span style={{ fontSize: 13 }}>
                                    এখনো কোনো পিসিতে চালু হয়নি।
                                  </span>
                                ) : (
                                  <table
                                    style={{
                                      width: "100%",
                                      borderCollapse: "collapse",
                                      fontSize: 13,
                                    }}
                                  >
                                    <thead>
                                      <tr>
                                        <th style={{ textAlign: "left", padding: "4px 8px 4px 0" }}>
                                          পিসি
                                        </th>
                                        <th style={{ textAlign: "left", padding: 4 }}>
                                          চালুর তারিখ
                                        </th>
                                        <th style={{ textAlign: "left", padding: 4 }}>
                                          শেষবার অনলাইন
                                        </th>
                                        <th style={{ textAlign: "left", padding: 4 }}>
                                          স্ট্যাটাস
                                        </th>
                                        <th style={{ textAlign: "left", padding: 4 }} />
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {lic.activations.map((m) => (
                                        <tr key={m.machineId || m.machineName}>
                                          <td style={{ padding: "4px 8px 4px 0" }}>
                                            {m.machineName || "—"}
                                          </td>
                                          <td style={{ padding: 4 }}>
                                            {formatMs(licenseTsToMs(m.activatedAt))}
                                          </td>
                                          <td style={{ padding: 4 }}>
                                            {formatMs(licenseTsToMs(m.lastSeen))}
                                          </td>
                                          <td style={{ padding: 4 }}>
                                            {m.status === "suspended" ? (
                                              <span className="badge-draft">বন্ধ</span>
                                            ) : (
                                              <span className="badge-published">চালু</span>
                                            )}
                                          </td>
                                          <td style={{ padding: 4 }}>
                                            {m.status === "suspended" ? (
                                              <button
                                                className="copy-btn"
                                                type="button"
                                                onClick={() =>
                                                  setMachineStatus(lic, m.machineId, "active")
                                                }
                                                title="এই পিসি আবার চালু করুন"
                                              >
                                                আবার চালু
                                              </button>
                                            ) : (
                                              <button
                                                className="copy-btn danger"
                                                type="button"
                                                onClick={() =>
                                                  setMachineStatus(lic, m.machineId, "suspended")
                                                }
                                                title="শুধু এই পিসিটাকে ছাড়ান — সিট খালি হবে"
                                              >
                                                Deactivate
                                              </button>
                                            )}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                )}
                              </td>
                            </tr>
                          </Fragment>
                        ))}
                        {!filteredLicenses.length && (
                          <tr>
                            <td colSpan={7} className="admin-empty">
                              {licenses.length === 0
                                ? "এখনো কোনো লাইসেন্স বানানো হয়নি — অর্ডার কনফার্ম করলেই কি আপনা-আপনি বানবে।"
                                : "খুঁজে কিছু পাওয়া যায়নি।"}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  <HelpCollapse>
                    <p className="fineprint">
                      প্রতি কি-তে ২টি সিট (বাসা + অফিস)। Deactivate চাপলে শুধু
                      ওই পিসিটাই ছাড়বে — রেকর্ড থাকবে, আবার চালু করা যাবে।
                      Reset চাপলে সব পিসি একসাথে ছাড়বে (সিট খালি হবে)।
                      Revoke চাপলে পুরো কি-টি বন্ধ হবে; “আবার চালু” চাপলে
                      কি-টি আবার বৈধ হবে। “নতুন কি” চাপলে নতুন কি বানবে আর
                      পুরোনো কি বন্ধ হবে — এক অর্ডারে একটাই চালু কি থাকে।
                    </p>
                  </HelpCollapse>
                </section>
              )}

              {/* OFFERS TAB — campaigns + personal offers + promo codes */}
              {tab === "campaigns" && (
                <section>
                  <h3 style={{ marginTop: 0 }}>অফার, ছাড় আর প্রোমো কোড</h3>
                  <p className="section-sub">
                    দাম, ছাড় আর কোড — সব এক জায়গা থেকে। নিচে দেখুন এখন
                    ক্রেতা কী দাম দেখছে, তারপর নতুন অফার বানান।
                  </p>

                  {/* PRICE SUMMARY — base price → effective price now */}
                  <div className="price-summary">
                    {priceSummary.map(({ product, base, eff, livePromos }) => (
                      <div className="panel price-summary-card" key={product.slug}>
                        <div className="price-summary-main">
                          <b>{product.name}</b>
                          <p className="price-line">
                            মূল দাম:{" "}
                            <span className="price-old">{formatPriceBdt(base)}</span>
                            এখন: <b>{eff.priceText}</b>
                          </p>
                          <p className="price-why">
                            {eff.source === "campaign" ? (
                              <>
                                <IconSparkle /> {eff.campaignTitle} চলছে —{" "}
                                {eff.type === "free"
                                  ? "ফ্রি"
                                  : `${eff.percent}% ছাড়`}
                              </>
                            ) : (
                              "কোনো ক্যাম্পেইন চলছে না — সাধারণ দাম"
                            )}
                            {livePromos.length > 0 && (
                              <>
                                {" "}· চালু প্রোমো কোড:{" "}
                                {livePromos
                                  .map(
                                    (x) =>
                                      `${x.code} (${
                                        x.type === "free"
                                          ? "ফ্রি"
                                          : `${x.percent}% ছাড়`
                                      })`
                                  )
                                  .join(", ")}{" "}
                                — ক্রেতা কোড বসালে পাবে
                              </>
                            )}
                          </p>
                        </div>
                        {product.id ? (
                          <div className="price-edit">
                            <label className="field" style={{ minWidth: 140 }}>
                              <span>দাম বদলান (টাকা)</span>
                              <input
                                type="number"
                                min="0"
                                value={priceEdits[product.slug] ?? base}
                                onChange={(e) =>
                                  setPriceEdits((m) => ({
                                    ...m,
                                    [product.slug]: e.target.value,
                                  }))
                                }
                              />
                            </label>
                            <button
                              className="btn"
                              type="button"
                              disabled={savingPrice === product.slug}
                              onClick={() =>
                                savePriceInline(
                                  product,
                                  priceEdits[product.slug] ?? base
                                )
                              }
                            >
                              {savingPrice === product.slug
                                ? "সেভ হচ্ছে…"
                                : "দাম সেভ করুন"}
                            </button>
                          </div>
                        ) : (
                          <p className="fineprint" style={{ margin: 0 }}>
                            দাম বদলাতে প্রোডাক্টটি প্রথমে Products ট্যাবে যোগ
                            করুন।
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* INLINE HELP — how each offer type reaches the buyer */}
                  <div className="panel admin-help">
                    <h3>অফার কীভাবে কাজ করে</h3>
                    <p>
                      <b>প্রাধান্য:</b> ব্যক্তিগত অফার &gt; প্রোমো কোড &gt;
                      ক্যাম্পেইন — একসাথে একটাই ছাড় লাগে।
                    </p>
                    <HelpCollapse>
                      <ul>
                        <li>
                          <b>ক্যাম্পেইন</b> — সবার দাম কমে যায়, প্রোডাক্ট কার্ডে
                          অফারটি দেখায়।
                        </li>
                        <li>
                          <b>প্রোমো কোড</b> — ক্রেতা চেকআউটে কোড বসালে ছাড় পায়;
                          চালু কোড থাকলেই চেকআউটে বাক্স দেখায়।
                        </li>
                        <li>
                          <b>ব্যক্তিগত অফার</b> — ওই ইমেইল চেকআউটে লিখলেই
                          আপনা-আপনি ছাড় লাগে; আর কেউ দেখতে পায় না।
                        </li>
                      </ul>
                    </HelpCollapse>
                  </div>

                  {/* GUIDED OFFER CREATOR — one form for all four kinds */}
                  <form className="admin-form panel" onSubmit={saveGuided}>
                    <h3>নতুন অফার বানান</h3>
                    <p className="section-sub">
                      ধরন বেছে নিন, মান বসান — নিচে দেখবেন ক্রেতা কী দাম
                      দেখবে।
                    </p>
                    <div className="offer-type-grid" role="radiogroup" aria-label="অফারের ধরন">
                      {[
                        {
                          kind: "campaign-percent",
                          title: "ক্যাম্পেইন · % ছাড়",
                          sub: "সবার জন্য, নির্দিষ্ট সময়",
                        },
                        {
                          kind: "campaign-free",
                          title: "ক্যাম্পেইন · ফ্রি",
                          sub: "সবার জন্য ফ্রি, নির্দিষ্ট সময়",
                        },
                        {
                          kind: "offer",
                          title: "ব্যক্তিগত অফার",
                          sub: "অনেক ইমেইলে একসাথে, লুকানো",
                        },
                        {
                          kind: "promo",
                          title: "প্রোমো কোড",
                          sub: "কোড শেয়ার করে সবাইকে",
                        },
                      ].map((t) => (
                        <button
                          key={t.kind}
                          type="button"
                          role="radio"
                          aria-checked={guided.kind === t.kind}
                          className={`offer-type-card${
                            guided.kind === t.kind ? " selected" : ""
                          }`}
                          onClick={() => setGuidedField("kind", t.kind)}
                        >
                          <b>{t.title}</b>
                          <span>{t.sub}</span>
                        </button>
                      ))}
                    </div>
                    <div className="admin-form-grid">
                      <label className="field">
                        <span>প্রোডাক্ট *</span>
                        <select
                          value={guided.productSlug}
                          onChange={(e) =>
                            setGuidedField("productSlug", e.target.value)
                          }
                        >
                          {productOptions.map((p) => (
                            <option key={p.slug} value={p.slug}>
                              {p.name} ({p.slug})
                            </option>
                          ))}
                        </select>
                      </label>
                      {guided.kind.startsWith("campaign") && (
                        <label className="field">
                          <span>শিরোনাম * (যেমন: ঈদ অফার)</span>
                          <input
                            value={guided.title}
                            onChange={(e) =>
                              setGuidedField("title", e.target.value)
                            }
                            placeholder="ঈদ অফার"
                          />
                        </label>
                      )}
                      {guided.kind === "promo" && (
                        <label className="field">
                          <span>কোড * (যেমন: EID50)</span>
                          <input
                            value={guided.code}
                            onChange={(e) =>
                              setGuidedField("code", e.target.value.toUpperCase())
                            }
                            placeholder="EID50"
                            autoComplete="off"
                          />
                        </label>
                      )}
                      {guided.kind === "offer" && (
                        <label
                          className="field"
                          style={{ gridColumn: "1 / -1" }}
                        >
                          <span>
                            ইমেইল * — এক লাইনে একটি করে (কমা দিয়েও চলবে)
                          </span>
                          <textarea
                            rows={4}
                            value={guided.emails}
                            onChange={(e) =>
                              setGuidedField("emails", e.target.value)
                            }
                            placeholder={"buyer1@example.com\nbuyer2@example.com\nbuyer3@example.com"}
                            autoComplete="off"
                          />
                          <small className="fineprint">
                            একসাথে যত ইচ্ছা তত ইমেইল বসান — পরে আবার একইভাবে
                            নতুন ইমেইল যোগ করতে পারবেন। আগেই আছে এমন ইমেইল
                            আপনা-আপনি বাদ যাবে।
                          </small>
                        </label>
                      )}
                      {(guided.kind === "offer" || guided.kind === "promo") && (
                        <label className="field">
                          <span>ধরন *</span>
                          <select
                            value={guided.valueType}
                            onChange={(e) =>
                              setGuidedField("valueType", e.target.value)
                            }
                          >
                            <option value="percent">শতাংশ ছাড় (%)</option>
                            <option value="free">সম্পূর্ণ ফ্রি</option>
                          </select>
                        </label>
                      )}
                      {guidedValueType === "percent" && (
                        <label className="field">
                          <span>ছাড় (%) *</span>
                          <input
                            type="number"
                            min={1}
                            max={100}
                            value={guided.percent}
                            onChange={(e) =>
                              setGuidedField("percent", e.target.value)
                            }
                          />
                        </label>
                      )}
                      {guided.kind === "offer" && (
                        <label className="field">
                          <span>নোট (ক্রেতা দেখবে, ঐচ্ছিক)</span>
                          <input
                            value={guided.note}
                            onChange={(e) =>
                              setGuidedField("note", e.target.value)
                            }
                            placeholder="যেমন: বন্ধুর জন্য বিশেষ ছাড়"
                          />
                        </label>
                      )}
                      {guided.kind !== "offer" && (
                        <>
                          <label className="field">
                            <span>শুরু (এখনই শুরু হচ্ছে)</span>
                            <input
                              type="datetime-local"
                              value={guided.startsAt}
                              onChange={(e) =>
                                setGuidedField("startsAt", e.target.value)
                              }
                            />
                          </label>
                          <label className="field">
                            <span>শেষ (৭ দিন পর)</span>
                            <input
                              type="datetime-local"
                              value={guided.endsAt}
                              onChange={(e) =>
                                setGuidedField("endsAt", e.target.value)
                              }
                            />
                          </label>
                          <label className="field field-check">
                            <input
                              type="checkbox"
                              checked={guided.active}
                              onChange={(e) =>
                                setGuidedField("active", e.target.checked)
                              }
                            />
                            <span>চালু (এখনই ক্রেতারা দেখবে)</span>
                          </label>
                        </>
                      )}
                      {guided.kind === "offer" && (
                        <p
                          className="fineprint"
                          style={{ gridColumn: "1 / -1", margin: 0 }}
                        >
                          ব্যক্তিগত অফার সবসময় চালু থাকে — মুছলেই বন্ধ হয়।
                        </p>
                      )}
                    </div>
                    <div className="offer-preview">
                      ক্রেতা দেখবে:{" "}
                      <span className="price-old">
                        {formatPriceBdt(guidedBase)}
                      </span>
                      {guidedPreview}
                      <small>{guidedPreviewNote}</small>
                    </div>
                    <div className="admin-form-actions">
                      <button className="btn" type="submit" disabled={savingGuided}>
                        {savingGuided ? "সেভ হচ্ছে…" : "অফার তৈরি করুন"}
                      </button>
                    </div>
                  </form>

                  <h3 style={{ marginTop: 32 }}>ক্যাম্পেইন (ছাড় / ফ্রি)</h3>
                  <HelpCollapse>
                    <p className="section-sub">
                      নির্দিষ্ট দিন বা উৎসবে সবাইকে ছাড় বা ফ্রি দিন — ক্যাম্পেইন
                      চালু থাকলে দাম আপনা-আপনি কমে যাবে, আর প্রোডাক্ট কার্ডে
                      অফারটি দেখা যাবে। সময় শেষ হলে দাম আগের মতো হয়ে যাবে।
                    </p>
                  </HelpCollapse>

                  {editingCampaign && (
                    <form className="admin-form panel" onSubmit={saveCampaign}>
                      <h3>ক্যাম্পেইন এডিট</h3>
                      <div className="admin-form-grid">
                        <label className="field">
                          <span>শিরোনাম * (যেমন: ঈদ অফার)</span>
                          <input
                            value={campaignForm.title}
                            onChange={(e) => setCampaignField("title", e.target.value)}
                            placeholder="ঈদ অফার"
                          />
                        </label>
                        <label className="field">
                          <span>প্রোডাক্ট *</span>
                          <select
                            value={campaignForm.productSlug}
                            onChange={(e) => setCampaignField("productSlug", e.target.value)}
                          >
                            {productOptions.map((p) => (
                              <option key={p.slug} value={p.slug}>
                                {p.name} ({p.slug})
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="field">
                          <span>ধরন *</span>
                          <select
                            value={campaignForm.type}
                            onChange={(e) => setCampaignField("type", e.target.value)}
                          >
                            <option value="percent">শতাংশ ছাড় (%)</option>
                            <option value="free">সম্পূর্ণ ফ্রি</option>
                          </select>
                        </label>
                        {campaignForm.type === "percent" && (
                          <label className="field">
                            <span>ছাড় (%) *</span>
                            <input
                              type="number"
                              min={1}
                              max={100}
                              value={campaignForm.percent}
                              onChange={(e) => setCampaignField("percent", e.target.value)}
                            />
                          </label>
                        )}
                        <label className="field">
                          <span>শুরু (খালি রাখলে এখনই শুরু)</span>
                          <input
                            type="datetime-local"
                            value={campaignForm.startsAt}
                            onChange={(e) => setCampaignField("startsAt", e.target.value)}
                          />
                        </label>
                        <label className="field">
                          <span>শেষ (খালি রাখলে শেষ নেই)</span>
                          <input
                            type="datetime-local"
                            value={campaignForm.endsAt}
                            onChange={(e) => setCampaignField("endsAt", e.target.value)}
                          />
                        </label>
                        <label className="field">
                          <span>চালু</span>
                          <select
                            value={campaignForm.active ? "on" : "off"}
                            onChange={(e) => setCampaignField("active", e.target.value === "on")}
                          >
                            <option value="on">চালু</option>
                            <option value="off">বন্ধ</option>
                          </select>
                        </label>
                      </div>
                      <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
                        <button className="btn" type="submit" disabled={savingCampaign}>
                          {savingCampaign ? "সেভ হচ্ছে…" : "সেভ করুন"}
                        </button>
                        <button
                          className="btn btn-ghost"
                          type="button"
                          onClick={() => setEditingCampaign(null)}
                        >
                          বাতিল
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>শিরোনাম</th>
                          <th>প্রোডাক্ট</th>
                          <th>ধরন</th>
                          <th>শুরু</th>
                          <th>শেষ</th>
                          <th>অবস্থা</th>
                          <th style={{ width: 260 }}>চালু / শেষ / কপি / এডিট / মুছুন</th>
                        </tr>
                      </thead>
                      <tbody>
                        {campaigns.map((c) => (
                          <tr key={c.id}>
                            <td>{c.title || "—"}</td>
                            <td>{c.productSlug || "—"}</td>
                            <td>
                              {c.type === "free" ? "ফ্রি" : `${c.percent}% ছাড়`}
                              <span className="row-sub">{priceLineFor(c)}</span>
                            </td>
                            <td>{c.startsAt ? formatMs(c.startsAt) : "এখনই"}</td>
                            <td>{c.endsAt ? formatMs(c.endsAt) : "শেষ নেই"}</td>
                            <td>
                              <StatusBadge item={c} />
                            </td>
                            <td>
                              <label
                                className="switch"
                                title={
                                  c.active
                                    ? "চালু — বন্ধ করতে চাপ দিন"
                                    : "বন্ধ — চালু করতে চাপ দিন"
                                }
                              >
                                <input
                                  type="checkbox"
                                  checked={!!c.active}
                                  onChange={() => toggleCampaign(c)}
                                  aria-label={`${c.title || "ক্যাম্পেইন"} চালু/বন্ধ`}
                                />
                                <span className="switch-track" />
                              </label>{" "}
                              {(c.endsAt == null || c.endsAt > Date.now()) && (
                                <button
                                  className="copy-btn"
                                  type="button"
                                  onClick={() => endNow("campaigns", c)}
                                  title="এখনই শেষ করুন — দাম আগের মতো হয়ে যাবে"
                                >
                                  এখনই শেষ করুন
                                </button>
                              )}{" "}
                              <button
                                className="copy-btn"
                                type="button"
                                onClick={() => duplicateCampaign(c)}
                                title="একই অফারের কপি বানান (বন্ধ অবস্থায়)"
                              >
                                কপি
                              </button>{" "}
                              <button
                                className="copy-btn"
                                type="button"
                                onClick={() => startEditCampaign(c)}
                              >
                                এডিট
                              </button>{" "}
                              <button
                                className="copy-btn danger"
                                type="button"
                                onClick={() => deleteCampaign(c.id, c.title)}
                              >
                                মুছুন
                              </button>
                            </td>
                          </tr>
                        ))}
                        {!campaigns.length && (
                          <tr>
                            <td colSpan={7} className="admin-empty">
                              এখনো কোনো ক্যাম্পেইন নেই — উপরের “নতুন অফার
                              বানান” ফর্ম থেকে বানান।
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <h3 style={{ marginTop: 32 }}>ব্যক্তিগত অফার (ইমেইল দিয়ে)</h3>
                  <HelpCollapse>
                    <p className="section-sub">
                      একজনকে ফ্রি, আরেকজনকে ১০% ছাড় — ইমেইল দিয়ে আলাদা অফার
                      দিন। ক্রেতা চেকআউটে অর্ডার ফর্মে সেই ইমেইলটি লিখলেই
                      ছাড়টি আপনা-আপনি লাগবে — আলাদা করে যাচাই করতে হয় না,
                      আর যাদের ইমেইল লিস্টে নেই তারা এই অফারের কথা দেখতেও
                      পাবে না। ব্যক্তিগত অফার প্রোমো কোড আর ক্যাম্পেইনের চেয়ে
                      বেশি প্রাধান্য পায়।
                    </p>
                    <p className="section-sub">
                      নতুন ব্যক্তিগত অফার যোগ করতে উপরের “নতুন অফার বানান”
                      ফর্মে ধরন হিসেবে “ব্যক্তিগত অফার” বেছে নিন — একসাথে
                      অনেকগুলো ইমেইল বসাতে পারেন, এক লাইনে একটি করে। পরে
                      আবার একইভাবে নতুন ইমেইল যোগ করতে পারবেন।
                    </p>
                  </HelpCollapse>
                  <p className="section-sub">
                    <b>মোট {bnDigits(offers.length)}টি ইমেইলে</b> ব্যক্তিগত
                    অফার দেওয়া আছে — নিচের তালিকায় সবাইকে এক জায়গায়
                    দেখা যাবে।
                  </p>

                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>ইমেইল</th>
                          <th>প্রোডাক্ট</th>
                          <th>ধরন</th>
                          <th>নোট</th>
                          <th>তারিখ</th>
                          <th>অবস্থা</th>
                          <th style={{ width: 90 }}>মুছুন</th>
                        </tr>
                      </thead>
                      <tbody>
                        {offers.map((o) => (
                          <tr key={o.id}>
                            <td className="admin-email">{o.email || "—"}</td>
                            <td>{o.productSlug || "—"}</td>
                            <td>
                              {o.type === "free" ? "ফ্রি" : `${o.percent}% ছাড়`}
                              <span className="row-sub">{priceLineFor(o)}</span>
                            </td>
                            <td>{o.note || "—"}</td>
                            <td>{formatDate(o.createdAt)}</td>
                            <td>
                              <span className="badge-live">সবসময় চালু</span>
                            </td>
                            <td>
                              <button
                                className="copy-btn danger"
                                type="button"
                                onClick={() => deleteOffer(o.id, o.email)}
                              >
                                মুছুন
                              </button>
                            </td>
                          </tr>
                        ))}
                        {!offers.length && (
                          <tr>
                            <td colSpan={7} className="admin-empty">
                              এখনো কোনো ব্যক্তিগত অফার নেই — উপরের “নতুন অফার
                              বানান” ফর্মে ধরন হিসেবে “ব্যক্তিগত অফার” বেছে
                              নিন — একসাথে অনেকগুলো ইমেইলও বসাতে পারেন।
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  <h3 style={{ marginTop: 32 }}>প্রোমো কোড</h3>
                  <HelpCollapse>
                    <p className="section-sub">
                      সবার সাথে শেয়ার করার মতো কোড বানান — পোস্টে, কমেন্টে বা
                      মেসেজে দিলে যে কেউ চেকআউটে কোডটি বসিয়ে ছাড় পাবে।
                      চেকআউটে প্রোমো কোডের বাক্সটা তখনই দেখাবে যখন অন্তত
                      একটা কোড চালু থাকবে আর তার সময় চলবে — কোনো চালু
                      কোড না থাকলে বাক্সটা লুকিয়ে থাকবে, ক্রেতারা জানতেই
                      পারবে না। ব্যক্তিগত অফার থাকলে সেটাই আগে লাগবে,
                      তারপর প্রোমো কোড, তারপর ক্যাম্পেইন — একসাথে একটাই
                      ছাড় লাগে।
                    </p>
                  </HelpCollapse>
                  {editingPromo && (
                    <form className="admin-form panel" onSubmit={savePromo}>
                      <h3>প্রোমো কোড এডিট</h3>
                      <div className="admin-form-grid">
                        <label className="field">
                          <span>কোড * (যেমন: EID50)</span>
                          <input
                            value={promoForm.code}
                            onChange={(e) => setPromoField("code", e.target.value.toUpperCase())}
                            placeholder="EID50"
                            autoComplete="off"
                          />
                        </label>
                        <label className="field">
                          <span>প্রোডাক্ট *</span>
                          <select
                            value={promoForm.productSlug}
                            onChange={(e) => setPromoField("productSlug", e.target.value)}
                          >
                            {productOptions.map((p) => (
                              <option key={p.slug} value={p.slug}>
                                {p.name} ({p.slug})
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="field">
                          <span>ধরন *</span>
                          <select
                            value={promoForm.type}
                            onChange={(e) => setPromoField("type", e.target.value)}
                          >
                            <option value="percent">শতাংশ ছাড় (%)</option>
                            <option value="free">সম্পূর্ণ ফ্রি</option>
                          </select>
                        </label>
                        {promoForm.type === "percent" && (
                          <label className="field">
                            <span>ছাড় (%) *</span>
                            <input
                              type="number"
                              min={1}
                              max={100}
                              value={promoForm.percent}
                              onChange={(e) => setPromoField("percent", e.target.value)}
                            />
                          </label>
                        )}
                        <label className="field">
                          <span>শুরু (খালি রাখলে এখনই শুরু)</span>
                          <input
                            type="datetime-local"
                            value={promoForm.startsAt}
                            onChange={(e) => setPromoField("startsAt", e.target.value)}
                          />
                        </label>
                        <label className="field">
                          <span>শেষ (খালি রাখলে শেষ নেই)</span>
                          <input
                            type="datetime-local"
                            value={promoForm.endsAt}
                            onChange={(e) => setPromoField("endsAt", e.target.value)}
                          />
                        </label>
                        <label className="field">
                          <span>চালু</span>
                          <select
                            value={promoForm.active ? "on" : "off"}
                            onChange={(e) => setPromoField("active", e.target.value === "on")}
                          >
                            <option value="on">চালু</option>
                            <option value="off">বন্ধ</option>
                          </select>
                        </label>
                      </div>
                      <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
                        <button className="btn" type="submit" disabled={savingPromo}>
                          {savingPromo ? "সেভ হচ্ছে…" : "সেভ করুন"}
                        </button>
                        <button
                          className="btn btn-ghost"
                          type="button"
                          onClick={() => setEditingPromo(null)}
                        >
                          বাতিল
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>কোড</th>
                          <th>প্রোডাক্ট</th>
                          <th>ধরন</th>
                          <th>শুরু</th>
                          <th>শেষ</th>
                          <th>অবস্থা</th>
                          <th style={{ width: 280 }}>চালু / শেষ / কপি / এডিট / মুছুন</th>
                        </tr>
                      </thead>
                      <tbody>
                        {promos.map((p) => (
                          <tr key={p.id}>
                            <td>
                              <b>{p.code || "—"}</b>{" "}
                              <button
                                className="copy-btn"
                                type="button"
                                onClick={() => copyPromoCode(p)}
                              >
                                {copiedId === `promo-${p.id}` ? "✓ কপি হয়েছে" : "কপি"}
                              </button>
                            </td>
                            <td>{p.productSlug || "—"}</td>
                            <td>
                              {p.type === "free" ? "ফ্রি" : `${p.percent}% ছাড়`}
                              <span className="row-sub">{priceLineFor(p)}</span>
                            </td>
                            <td>{p.startsAt ? formatMs(p.startsAt) : "এখনই"}</td>
                            <td>{p.endsAt ? formatMs(p.endsAt) : "শেষ নেই"}</td>
                            <td>
                              <StatusBadge item={p} />
                            </td>
                            <td>
                              <label
                                className="switch"
                                title={
                                  p.active
                                    ? "চালু — বন্ধ করতে চাপ দিন"
                                    : "বন্ধ — চালু করতে চাপ দিন"
                                }
                              >
                                <input
                                  type="checkbox"
                                  checked={!!p.active}
                                  onChange={() => togglePromo(p)}
                                  aria-label={`প্রোমো কোড ${p.code} চালু/বন্ধ`}
                                />
                                <span className="switch-track" />
                              </label>{" "}
                              {(p.endsAt == null || p.endsAt > Date.now()) && (
                                <button
                                  className="copy-btn"
                                  type="button"
                                  onClick={() => endNow("promocodes", p)}
                                  title="এখনই শেষ করুন — চেকআউটের বাক্সটাও লুকিয়ে যাবে"
                                >
                                  এখনই শেষ করুন
                                </button>
                              )}{" "}
                              <button
                                className="copy-btn"
                                type="button"
                                onClick={() => duplicatePromo(p)}
                                title="একই ছাড়ের কপি বানান (বন্ধ অবস্থায়)"
                              >
                                কপি
                              </button>{" "}
                              <button
                                className="copy-btn"
                                type="button"
                                onClick={() => startEditPromo(p)}
                              >
                                এডিট
                              </button>{" "}
                              <button
                                className="copy-btn danger"
                                type="button"
                                onClick={() => deletePromo(p.id, p.code)}
                              >
                                মুছুন
                              </button>
                            </td>
                          </tr>
                        ))}
                        {!promos.length && (
                          <tr>
                            <td colSpan={7} className="admin-empty">
                              এখনো কোনো প্রোমো কোড নেই — উপরের “নতুন অফার
                              বানান” ফর্মে ধরন হিসেবে “প্রোমো কোড” বেছে নিন।
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <p className="fineprint">
                    ফ্রি হলে (ক্যাম্পেইন বা অফার — যেটাই হোক) ক্রেতা শুধু
                    ইমেইল দিয়ে ডাউনলোড পাবে — কোনো যাচাই লাগে না, কারণ
                    পেমেন্টের কিছু নেই। ইমেইলটি অ্যাডমিনের Emails ট্যাবে জমা
                    হয়।
                  </p>
                </section>
              )}
            </>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
