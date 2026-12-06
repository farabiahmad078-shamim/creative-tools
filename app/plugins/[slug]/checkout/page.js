"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";

import SiteHeader from "../../../components/SiteHeader";
import SiteFooter from "../../../components/SiteFooter";
import {
  BUILT_IN_PRODUCT,
  fetchCampaigns,
  fetchOfferForEmail,
  fetchProductBySlug,
  getEffectivePrice,
  isPaidProduct,
  recordDownloadEmail,
  recordOrder,
} from "../../../../lib/products";
import { BKASH_NUMBER, buildWhatsAppOrderLink } from "../../../../lib/payment";
import { firebaseConfigured } from "../../../../lib/firebase";

/* Paid checkout — manual bKash (no gateway). The buyer sends money,
   then submits name / mobile / email / TrxID. The order is saved to
   Firestore for the admin to verify; the download link is NOT shown
   here — a fake TrxID must not unlock it. Free products never reach
   this form: they keep the email-gated download on the detail page. */

function bnDigits(s) {
  return String(s ?? "").replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);
}

export default function Checkout() {
  const params = useParams();
  const slug = params?.slug;
  const [product, setProduct] = useState(null);
  const [state, setState] = useState("loading"); // loading | ready | missing
  const [campaigns, setCampaigns] = useState([]);
  const [offer, setOffer] = useState(null); // personal offer for this buyer
  const [offerEmail, setOfferEmail] = useState("");
  const [offerChecking, setOfferChecking] = useState(false);
  const [offerMsg, setOfferMsg] = useState("");
  const [freeDone, setFreeDone] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [trxId, setTrxId] = useState("");
  const [error, setError] = useState("");
  const errorRef = useRef(null);
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState(null); // submitted order (confirmation state)
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let alive = true;
    (async () => {
      let p = await fetchProductBySlug(slug);
      if (!p && slug === BUILT_IN_PRODUCT.slug) p = BUILT_IN_PRODUCT;
      if (!alive) return;
      if (p) {
        setProduct(p);
        setState("ready");
      } else {
        setState("missing");
      }
    })();
    fetchCampaigns().then((list) => {
      if (alive) setCampaigns(list);
    });
    return () => {
      alive = false;
    };
  }, [slug]);

  const paid = isPaidProduct(product);
  /* Campaign first, then the buyer's personal offer (personal beats
     campaign). Effective price 0 = free — email-only instant download,
     no verification, no order. */
  const effective = getEffectivePrice(product, campaigns, offer);
  const campaignOnly = getEffectivePrice(product, campaigns, null);
  const priceText = effective.priceText;
  const priceBdt = effective.priceBdt;
  const discounted = effective.type !== "normal";
  const showFree = paid && effective.priceBdt === 0;

  /* "অফার আছে?" — buyer types their email; an exact match applies
     the personal discount to this checkout. */
  async function checkOffer() {
    const clean = offerEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setOfferMsg("সঠিক ইমেইল ঠিকানা দিন।");
      return;
    }
    setOfferChecking(true);
    setOfferMsg("");
    const found = await fetchOfferForEmail(clean, slug);
    setOfferChecking(false);
    if (found) {
      setOffer(found);
      setEmail(found.email);
      setOfferMsg("");
    } else {
      setOffer(null);
      setOfferMsg("এই ইমেইলে কোনো অফার পাওয়া যায়নি।");
    }
  }

  function clearOffer() {
    setOffer(null);
    setOfferMsg("");
  }

  /* Free (campaign / personal offer) — email only, instant download.
     The email is still saved to the admin Emails tab. */
  async function handleFreeDownload(e) {
    e.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError("সঠিক ইমেইল ঠিকানা দিন।");
      return;
    }
    setError("");
    try {
      window.localStorage.setItem("ct-email", value);
    } catch {
      // ignore storage failures
    }
    recordDownloadEmail(value, product);
    setFreeDone(true);
    const a = document.createElement("a");
    a.href = product.downloadUrl;
    a.download = "";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(BKASH_NUMBER);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // copy unavailable; the number is shown in full anyway.
    }
  }

  function fail(msg) {
    setError(msg);
    window.setTimeout(
      () => errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }),
      50
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!name.trim()) {
      fail("আপনার নাম দিন।");
      return;
    }
    const phoneClean = phone.replace(/[\s-]/g, "");
    if (!/^01[3-9]\d{8}$/.test(phoneClean)) {
      fail("সঠিক WhatsApp নম্বর দিন (১১ সংখ্যা, 01 দিয়ে শুরু)।");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      fail("সঠিক ইমেইল ঠিকানা দিন।");
      return;
    }
    if (!trxId.trim()) {
      fail("Transaction ID (TrxID) দিন।");
      return;
    }
    const data = {
      productSlug: product.slug,
      productName: product.name,
      amountBdt: priceBdt,
      campaignTitle: effective.campaignTitle || "",
      offerApplied: !!effective.offerApplied,
      name: name.trim(),
      phone: phoneClean,
      email: email.trim(),
      trxId: trxId.trim(),
    };
    setSubmitting(true);
    /* Best effort: Firestore first, localStorage fallback — the order
       is never lost because of a network error. A 12s timeout stops a
       hung write from freezing the button forever. */
    let saved = false;
    try {
      saved = await Promise.race([
        recordOrder(data),
        new Promise((resolve) =>
          window.setTimeout(() => resolve(false), 12000)
        ),
      ]);
    } catch {
      saved = false;
    }
    if (!saved) {
      try {
        const prev = JSON.parse(
          window.localStorage.getItem("ct-pending-orders") || "[]"
        );
        prev.push({ ...data, createdAt: new Date().toISOString() });
        window.localStorage.setItem("ct-pending-orders", JSON.stringify(prev));
      } catch {
        // ignore storage failures
      }
    }
    setSubmitting(false);
    setOrder(data);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      <SiteHeader />
      <main>
        <section className="section">
          <div className="wrap">
            {state === "loading" && <p className="section-sub">লোড হচ্ছে…</p>}

            {state === "missing" && (
              <>
                <p className="kicker">পাওয়া যায়নি</p>
                <h2>এই প্রোডাক্টটি খুঁজে পাওয়া যায়নি</h2>
                <p className="section-sub">
                  ঠিকানাটি ভুল হতে পারে, বা প্রোডাক্টটি আর স্টোরে নেই।
                </p>
                <p>
                  <a className="btn btn-ghost" href="/#plugins">
                    ← সব প্লাগইন দেখুন
                  </a>
                </p>
              </>
            )}

            {state === "ready" && product && !paid && (
              <>
                <p className="kicker">{product.name}</p>
                <h2>এই প্রোডাক্টটি ফ্রি</h2>
                <p className="section-sub">
                  {product.name} কিনতে হয় না — প্রোডাক্ট পেজ থেকে ইমেইল
                  দিলেই ডাউনলোড করা যাবে।
                </p>
                <p>
                  <a className="btn" href={`/plugins/${product.slug}#download`}>
                    ↓ ফ্রি ডাউনলোড করুন
                  </a>
                </p>
              </>
            )}

            {state === "ready" && product && paid && showFree && !freeDone && (
              <>
                <a className="back-link" href={`/plugins/${product.slug}`}>
                  ← {product.name}
                </a>
                <p className="kicker">{effective.campaignTitle || "ফ্রি অফার"}</p>
                <h2>
                  {product.name} {product.version || ""} — ফ্রি!
                </h2>
                <p className="section-sub">
                  {discounted ? (
                    <>
                      <span className="price-old">{effective.originalPriceText}</span>{" "}
                      এখন সম্পূর্ণ ফ্রি — ইমেইল দিলেই ডাউনলোড শুরু হবে, কোনো
                      পেমেন্ট লাগবে না।
                    </>
                  ) : (
                    "ইমেইল দিলেই ডাউনলোড শুরু হবে।"
                  )}
                </p>
                <form className="panel checkout-form" onSubmit={handleFreeDownload} noValidate>
                  <h3>আপনার ইমেইল দিন</h3>
                  <label className="field">
                    <span>ইমেইল *</span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      autoComplete="email"
                      disabled={!!offer}
                    />
                    {offer && (
                      <small style={{ color: "var(--muted)", fontSize: 13 }}>
                        অফারের ইমেইল — বদলাতে উপরে অফার বাতিল করুন।
                      </small>
                    )}
                  </label>
                  {error && (
                    <p className="form-error" role="alert">
                      ⚠ {error}
                    </p>
                  )}
                  <button className="btn btn-pulse checkout-submit" type="submit">
                    <span className="btn-arrow">↓</span> ফ্রি ডাউনলোড করুন
                  </button>
                  <p className="fineprint">
                    আপনার ইমেইলটি অ্যাডমিন প্যানেলে সংরক্ষণ করা হবে।
                  </p>
                </form>
              </>
            )}

            {state === "ready" && product && paid && showFree && freeDone && (
              <>
                <div className="panel form-ok" style={{ marginTop: 8 }}>
                  <h2 style={{ marginTop: 0 }}>✓ ডাউনলোড শুরু হয়েছে</h2>
                  <p>
                    {product.name} ডাউনলোড হচ্ছে। শুরু না হলে{" "}
                    <a href={product.downloadUrl} download>
                      ফাইলটি আবার ডাউনলোড করতে এখানে ক্লিক করুন
                    </a>
                    ।
                  </p>
                  <p>
                    ডাউনলোডের সাথে গাইড দুটোও রাখুন — খুলে প্রিন্ট বা PDF
                    হিসেবে সেভ করে নিতে পারবেন।
                  </p>
                  <div className="guide-cta">
                    <a className="btn btn-ghost" href="/install-guide">
                      ইনস্টলেশন গাইড দেখুন
                    </a>
                    <a className="btn btn-ghost" href="/user-guide">
                      ব্যবহারের গাইড দেখুন
                    </a>
                  </div>
                  <p>
                    <a className="btn btn-ghost" href="/#plugins">
                      ← স্টোরে ফিরুন
                    </a>
                  </p>
                </div>
              </>
            )}

            {state === "ready" && product && paid && !showFree && !order && (
              <>
                <a className="back-link" href={`/plugins/${product.slug}`}>
                  ← {product.name}
                </a>
                <p className="kicker">অর্ডার করুন</p>
                <h2>
                  {product.name} {product.version || ""} —{" "}
                  {discounted ? (
                    <>
                      <span className="price-old">{effective.originalPriceText}</span>{" "}
                      {priceText}
                    </>
                  ) : (
                    priceText
                  )}
                </h2>
                <p className="section-sub">
                  bKash-এ টাকা পাঠান, তারপর নিচের ফর্মটি পূরণ করুন।
                </p>

                {/* OFFER CHECK — personal offer by email */}
                {campaignOnly.priceBdt > 0 && (
                  <div className="panel offer-box reveal">
                    <h3>অফার আছে?</h3>
                    <p className="section-sub" style={{ marginBottom: 12 }}>
                      আপনার ইমেইলে ব্যক্তিগত অফার থাকলে এখানে যাচাই করুন —
                      ছাড় থাকলে দাম আপনা-আপনি কমে যাবে।
                    </p>
                    {!offer ? (
                      <div className="offer-row">
                        <input
                          type="email"
                          value={offerEmail}
                          onChange={(e) => setOfferEmail(e.target.value)}
                          placeholder="you@example.com"
                          autoComplete="email"
                          aria-label="অফার যাচাইয়ের ইমেইল"
                        />
                        <button
                          className="btn"
                          type="button"
                          onClick={checkOffer}
                          disabled={offerChecking}
                        >
                          {offerChecking ? "যাচাই হচ্ছে…" : "যাচাই করুন"}
                        </button>
                      </div>
                    ) : (
                      <p className="offer-ok">
                        ✓ আপনার অফার পাওয়া গেছে —{" "}
                        {offer.type === "free"
                          ? "সম্পূর্ণ ফ্রি!"
                          : `${offer.percent}% ছাড়`}
                        {offer.note ? ` (${offer.note})` : ""}{" "}
                        <button
                          className="copy-btn"
                          type="button"
                          onClick={clearOffer}
                        >
                          অফার বাতিল
                        </button>
                      </p>
                    )}
                    {offerMsg && <p className="offer-note">{offerMsg}</p>}
                  </div>
                )}

                {discounted && (
                  <p className="campaign-line">
                    <span className="campaign-title">🎉 {effective.campaignTitle}</span>
                    <span className="campaign-price">
                      <span className="price-old">{effective.originalPriceText}</span>
                      {priceText}
                      {effective.type === "percent" ? ` (${effective.percent}% ছাড়)` : " — ফ্রি!"}
                    </span>
                  </p>
                )}

                {/* 3 STEPS */}
                <ol className="pay-steps">
                  <li>
                    <b>১</b>
                    <span>টাকা পাঠান</span>
                  </li>
                  <li>
                    <b>২</b>
                    <span>তথ্য দিন</span>
                  </li>
                  <li>
                    <b>৩</b>
                    <span>লিংক পান</span>
                  </li>
                </ol>

                {/* 1 — PAYMENT CARD */}
                <div className="panel pay-card reveal">
                  <p className="pay-step">ধাপ ১ — bKash-এ টাকা পাঠান</p>
                  <p className="pay-label">bKash (Personal)</p>
                  <div className="pay-number-row">
                    <b className="pay-number">{BKASH_NUMBER}</b>
                    <button
                      className="copy-btn"
                      type="button"
                      onClick={copyNumber}
                    >
                      {copied ? "✓ কপি হয়েছে" : "কপি"}
                    </button>
                  </div>
                  <p className="pay-amount">
                    পাঠাবেন: <b>{priceText}</b>
                  </p>
                  <p className="pay-warning">
                    ⚠ Send Money করুন — Payment বা Cash Out নয়।
                  </p>
                </div>

                {/* 2 — ORDER FORM */}
                <form
                  className="panel checkout-form"
                  onSubmit={handleSubmit}
                  noValidate
                >
                  <h3>ধাপ ২ — আপনার তথ্য দিন</h3>
                  <div className="checkout-grid">
                    <label className="field">
                      <span>আপনার নাম *</span>
                      <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="আপনার নাম"
                        autoComplete="name"
                      />
                    </label>
                    <label className="field">
                      <span>WhatsApp নম্বর *</span>
                      <input
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="01XXXXXXXXX"
                        inputMode="tel"
                        autoComplete="tel"
                      />
                      <small style={{ color: "var(--muted)", fontSize: 13 }}>
                        ডাউনলোড লিংক এই নম্বরে WhatsApp-এ পাঠানো হবে।
                      </small>
                    </label>
                    <label className="field">
                      <span>ইমেইল *</span>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        autoComplete="email"
                        disabled={!!offer}
                      />
                      {offer && (
                        <small style={{ color: "var(--muted)", fontSize: 13 }}>
                          অফারের ইমেইল — বদলাতে উপরে অফার বাতিল করুন।
                        </small>
                      )}
                    </label>
                    <label className="field">
                      <span>Transaction ID (TrxID) *</span>
                      <input
                        value={trxId}
                        onChange={(e) => setTrxId(e.target.value)}
                        placeholder="bKash মেসেজের TrxID"
                        autoComplete="off"
                      />
                    </label>
                  </div>
                  {error && (
                    <p ref={errorRef} className="form-error" role="alert">
                      ⚠ {error}
                    </p>
                  )}
                  <button
                    className="btn btn-pulse checkout-submit"
                    type="submit"
                    disabled={submitting}
                  >
                    {submitting ? "জমা হচ্ছে…" : "অর্ডার সম্পূর্ণ করুন"}
                  </button>
                  <p className="fineprint">
                    টাকা পাঠানোর পর মেসেজে আসা TrxID-টি উপরে দিন।
                  </p>
                </form>
              </>
            )}

            {state === "ready" && product && paid && order && (
              <>
                <div className="panel form-ok" style={{ marginTop: 8 }}>
                  <h2 style={{ marginTop: 0 }}>✓ অর্ডার জমা হয়েছে</h2>
                  <p>
                    আপনার TrxID যাচাই করে ডাউনলোড লিংক WhatsApp-এ বা ইমেইলে
                    পাঠানো হবে।
                  </p>
                  <p>
                    আরও তাড়াতাড়ি পেতে নিচের বাটনে চাপ দিয়ে WhatsApp-এ
                    মেসেজ পাঠান — আপনার নাম আর TrxID আগে থেকেই লেখা থাকবে।
                  </p>
                  <a
                    className="btn btn-whatsapp"
                    href={buildWhatsAppOrderLink(order)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                    </svg>
                    WhatsApp-এ মেসেজ পাঠান
                  </a>
                  <p className="fineprint" style={{ marginTop: 16 }}>
                    অর্ডার: {order.productName} · {bnDigits(order.amountBdt)}{" "}
                    টাকা · TrxID: {order.trxId}
                    {!firebaseConfigured &&
                      " · নোট: এই ব্রাউজারে Firebase যুক্ত নেই, তাই অর্ডারটি আপাতত এই ডিভাইসেই সংরক্ষণ করা হয়েছে।"}
                  </p>
                  <p>
                    <a className="btn btn-ghost" href="/#plugins">
                      ← স্টোরে ফিরুন
                    </a>
                  </p>
                </div>
              </>
            )}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
