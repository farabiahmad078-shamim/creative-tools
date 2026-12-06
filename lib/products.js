/* Products + download emails — Firestore when configured, built-in
   fallback otherwise. Every function here is best-effort: any failure
   (no config, no network, no permission) returns the fallback instead
   of throwing, so the storefront never breaks because of Firebase. */

import { firebaseConfigured, getFirebase } from "./firebase";

/* The built-in product — identical to the hardcoded card that shipped
   in v1–v6.5. Used as the storefront fallback AND as the seed the
   admin can insert into Firestore with one click. */
export const BUILT_IN_PRODUCT = {
  slug: "creative-shelf",
  name: "Creative Shelf",
  version: "v3.0.15",
  versionLine: "v3.0.15 · Premiere Pro + After Effects",
  tagline: "SFX, বি-রোল, অ্যাসেট আর নোট — সব এক শেলফে, Adobe-র ভেতরেই।",
  description:
    "SFX, বি-রোল, অ্যাসেট আর নোট — সব এক শেলফে, Adobe-র ভেতরেই। ফোল্ডার লিংক করুন, কালেকশন সাজান, আর টাইমলাইন না ছেড়েই কাজ করুন।",
  priceText: "৳৪৯",
  badge: "৳৪৯",
  isPaid: true,
  priceBdt: 49,
  downloadUrl:
    "https://github.com/farabiahmad078-shamim/creative-tools/releases/download/v3.0.15/Creative-Shelf-v3.0.15.zip",
  imageUrl: "/images/hero-panel.jpg",
  logoUrl: "/creative-shelf-logo.png",
  meta: "Windows 10 / 11 · অ্যাকাউন্ট বা সাবস্ক্রিপশন লাগে না",
  features: ["SFX লাইব্রেরি", "V-Roll কালেকশন", "Creative Notes", "Text FX ও গ্রেডিয়েন্ট"],
  published: true,
  order: 1,
};

/* A product is paid when it is flagged paid or carries a price.
   Free products (no flag, no price) keep the email-gated download. */
export function isPaidProduct(product) {
  if (!product) return false;
  if (product.isPaid === true) return true;
  return typeof product.priceBdt === "number" && product.priceBdt > 0;
}

export function slugify(text) {
  return (text || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function normalise(doc) {
  const d = { id: doc.id, ...doc.data() };
  if (!d.slug) d.slug = slugify(d.name || d.id);
  if (!d.features) d.features = [];
  if (typeof d.order !== "number") d.order = 99;
  /* Stale-seed repair: a Creative Shelf doc saved before the paid
     launch (v7 seed) has priceText "ফ্রি" and no paid markers. The
     user fixed the price at ৳৪৯ — a doc with no paid marker at all
     is the old seed, not a deliberate free choice, so repair it
     here. A doc that DOES carry a price (priceBdt) or an isPaid
     flag is respected as-is. */
  if (
    d.slug === BUILT_IN_PRODUCT.slug &&
    d.isPaid !== true &&
    typeof d.priceBdt !== "number" &&
    (d.priceText === "ফ্রি" || !d.priceText)
  ) {
    d.isPaid = true;
    d.priceBdt = BUILT_IN_PRODUCT.priceBdt;
    d.priceText = BUILT_IN_PRODUCT.priceText;
    d.badge = BUILT_IN_PRODUCT.badge;
  }
  return d;
}

/* All published products, ordered. Empty/unconfigured Firestore →
   the built-in Creative Shelf, so the store is never empty. */
export async function fetchProducts() {
  try {
    const fb = await getFirebase();
    if (!fb) return [BUILT_IN_PRODUCT];
    const { collection, getDocs } = await import("firebase/firestore");
    const snap = await getDocs(collection(fb.db, "products"));
    const list = snap.docs
      .map(normalise)
      .filter((p) => p.published !== false)
      .sort((a, b) => (a.order || 99) - (b.order || 99));
    return list.length ? list : [BUILT_IN_PRODUCT];
  } catch {
    return [BUILT_IN_PRODUCT];
  }
}

/* One product by slug — for the generic /plugins/[slug] page.
   Returns null when there is no such product. */
export async function fetchProductBySlug(slug) {
  try {
    const fb = await getFirebase();
    if (!fb) return null;
    const { collection, getDocs, query, where, limit } = await import("firebase/firestore");
    const snap = await getDocs(
      query(collection(fb.db, "products"), where("slug", "==", slug), limit(1))
    );
    return snap.empty ? null : normalise(snap.docs[0]);
  } catch {
    return null;
  }
}

/* Save a downloader's email. Returns true when it reached Firestore.
   Never throws — when Firebase is off or unreachable the caller just
   keeps the localStorage copy (today's behaviour). */
export async function recordDownloadEmail(email, product) {
  try {
    const fb = await getFirebase();
    if (!fb) return false;
    const { collection, addDoc, serverTimestamp } = await import("firebase/firestore");
    await addDoc(collection(fb.db, "emails"), {
      email: (email || "").trim().toLowerCase(),
      productSlug: product?.slug || "",
      productName: product?.name || "",
      createdAt: serverTimestamp(),
    });
    return true;
  } catch {
    return false;
  }
}

/* Save a paid order (manual bKash checkout). Returns true when it
   reached Firestore. Never throws — the caller keeps a localStorage
   copy as fallback, exactly like recordDownloadEmail. */
export async function recordOrder(order) {
  try {
    const fb = await getFirebase();
    if (!fb) return false;
    const { collection, addDoc, serverTimestamp } = await import("firebase/firestore");
    await addDoc(collection(fb.db, "orders"), {
      productSlug: order?.productSlug || "",
      productName: order?.productName || "",
      amountBdt: typeof order?.amountBdt === "number" ? order.amountBdt : 0,
      name: (order?.name || "").trim(),
      phone: (order?.phone || "").trim(),
      email: (order?.email || "").trim().toLowerCase(),
      trxId: (order?.trxId || "").trim(),
      status: "pending",
      createdAt: serverTimestamp(),
    });
    return true;
  } catch {
    return false;
  }
}

export { firebaseConfigured };
