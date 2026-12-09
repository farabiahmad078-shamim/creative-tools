"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";

import SiteHeader from "../../../components/SiteHeader";
import SiteFooter from "../../../components/SiteFooter";
import { IconKey, IconSparkle, IconWarn } from "../../../components/icons";
import {
  BUILT_IN_PRODUCT,
  fetchCampaigns,
  fetchLivePromos,
  fetchOfferForEmail,
  fetchProductBySlug,
  fetchPromoByCode,
  getEffectivePrice,
  isPaidProduct,
  mapEffectiveSource,
  normalisePromoCode,
  promoIsLive,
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
  const [offer, setOffer] = useState(null); // personal offer for this buyer (silent)
  const [offerDismissed, setOfferDismissed] = useState(""); // email the buyer cleared the offer for
  const offerCheckTimer = useRef(null);
  const offerCheckSeq = useRef(0);
  const [promo, setPromo] = useState(null); // applied promo code
  const [promoAvailable, setPromoAvailable] = useState(false); // any live code for this product?
  const [promoCode, setPromoCode] = useState("");
  const [promoChecking, setPromoChecking] = useState(false);
  const [promoMsg, setPromoMsg] = useState("");
  const [freeDone, setFreeDone] = useState(false);
  /* Free-download license key — minted server-side by
     POST /api/free-license and shown on this page at once (the buyer
     never has to open email). freeKeyPending means the server is not
     configured yet (service account missing): the download still
     goes through and Shamim sends the key by hand. */
  const [freeKey, setFreeKey] = useState("");
  const [freeKeyExisting, setFreeKeyExisting] = useState(false);
  const [freeMinting, setFreeMinting] = useState(false);
  const [freeKeyPending, setFreeKeyPending] = useState(false);
  /* True when the pending (not-configured) path could NOT save the
     buyer's email — without it Shamim never learns the email, so
     the pending notice must say so instead of promising a key. */
  const [freeEmailSaveFailed, setFreeEmailSaveFailed] = useState(false);
  const [keyCopied, setKeyCopied] = useState(false);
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
    /* Promo box visibility: it shows only while the owner has a live
       promo code switched on for this product (see fetchLivePromos).
       No live code → no box at all. */
    fetchLivePromos(slug).then((live) => {
      if (alive) setPromoAvailable(live);
    });
    return () => {
      alive = false;
    };
  }, [slug]);

  const paid = isPaidProduct(product);
  /* Precedence (one discount only, no stacking): personal email offer
     > promo code > campaign. Effective price 0 = free — email-only
     instant download, no verification, no order. */
  const effective = getEffectivePrice(product, campaigns, offer, promo);
  const campaignOnly = getEffectivePrice(product, campaigns, null);
  const priceText = effective.priceText;
  const priceBdt = effective.priceBdt;
  const discounted = effective.type !== "normal";
  const showFree = paid && effective.priceBdt === 0;

  /* SILENT personal-offer lookup — no visible "অফার আছে?" box.
     The buyer just types their email in the order form; when it
     matches a listed offer the discount applies by itself. A
     non-listed email sees nothing at all — no hint offers exist. */
  async function checkOfferSilent(value) {
    const clean = (value || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setOffer(null);
      return;
    }
    if (clean === offerDismissed) {
      setOffer(null);
      return;
    }
    const seq = ++offerCheckSeq.current;
    const found = await fetchOfferForEmail(clean, slug);
    if (seq !== offerCheckSeq.current) return; // stale — user kept typing
    if (found) setOffer(found);
    else setOffer(null);
  }

  /* Order-form email: re-check on every change (debounced) and on
     blur. Changing the email clears a previously applied offer first
     so the new email is checked fresh. */
  function handleEmailChange(value) {
    setEmail(value);
    if (offerDismissed) setOfferDismissed("");
    if (offer) setOffer(null);
    if (offerCheckTimer.current) window.clearTimeout(offerCheckTimer.current);
    offerCheckTimer.current = window.setTimeout(
      () => checkOfferSilent(value),
      600
    );
  }

  function handleEmailBlur() {
    if (offerCheckTimer.current) window.clearTimeout(offerCheckTimer.current);
    checkOfferSilent(email);
  }

  function clearOffer() {
    setOfferDismissed(email.trim().toLowerCase());
    setOffer(null);
  }

  /* Promo code — visible to everyone, codes are meant to be shared. */
  async function applyPromo() {
    const code = normalisePromoCode(promoCode);
    if (!code) {
      setPromoMsg("প্রোমো কোড দিন।");
      return;
    }
    setPromoChecking(true);
    setPromoMsg("");
    const found = await fetchPromoByCode(code, slug);
    setPromoChecking(false);
    if (found && promoIsLive(found)) {
      setPromo(found);
      setPromoCode(found.code);
      setPromoMsg("");
    } else {
      setPromo(null);
      setPromoMsg("এই কোডটি প্রযোজ্য নয়।");
    }
  }

  function clearPromo() {
    setPromo(null);
    setPromoCode("");
    setPromoMsg("");
  }

  async function copyFreeKey() {
    if (!freeKey) return;
    try {
      await navigator.clipboard.writeText(freeKey);
      setKeyCopied(true);
      window.setTimeout(() => setKeyCopied(false), 1500);
    } catch {
      // copy unavailable; the key is shown in full anyway.
    }
  }

  /* Free (campaign / personal offer / promo) — email only, instant
     download + a personal license key shown on this page at once.
     The key is minted server-side (POST /api/free-license), which
     re-checks that a free offer is actually live for this buyer —
     the page never decides by itself. The email is still saved to
     the admin Emails tab. */
  async function handleFreeDownload(e) {
    e.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError("সঠিক ইমেইল ঠিকানা দিন।");
      return;
    }
    setError("");
    setFreeKey("");
    setFreeKeyExisting(false);
    setFreeKeyPending(false);
    setFreeEmailSaveFailed(false);
    setFreeMinting(true);
    let minted = null;
    let pending = false;
    try {
      const res = await fetch("/api/free-license", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: value,
          productSlug: slug,
          promoCode: promo?.code || "",
        }),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.ok && json.key) {
        minted = json;
      } else if (json?.error === "no-free-offer") {
        setError("এই ফ্রি অফারটি এখন আর চালু নেই — ফ্রি ডাউনলোড সম্ভব নয়।");
        setFreeMinting(false);
        return;
      } else if (json?.error === "revoked") {
        setError("এই ইমেইলের ফ্রি লাইসেন্স কী বন্ধ করা হয়েছে — শামীমের সাথে যোগাযোগ করুন।");
        setFreeMinting(false);
        return;
      } else if (json?.error === "not-configured") {
        /* Server not set up yet: the download still goes through —
           the key follows by hand (see the notice on the next screen). */
        pending = true;
      } else {
        setError("লাইসেন্স কী বানানো যায়নি — আবার চেষ্টা করুন।");
        setFreeMinting(false);
        return;
      }
    } catch {
      setError("লাইসেন্স কী বানানো যায়নি — আবার চেষ্টা করুন।");
      setFreeMinting(false);
      return;
    }
    setFreeMinting(false);
    if (minted) {
      setFreeKey(minted.key);
      setFreeKeyExisting(!!minted.existing);
    }
    if (pending) setFreeKeyPending(true);
    try {
      window.localStorage.setItem("ct-email", value);
    } catch {
      // ignore storage failures
    }
    /* Save the downloader's email for the admin Emails tab. In the
       pending path the key can only reach the buyer if Shamim knows
       this email — so await the write there and say so on screen
       when it fails. Otherwise it stays fire-and-forget (the key
       is already on screen, the email is a nice-to-have). */
    if (pending) {
      const saved = await recordDownloadEmail(
        value,
        product,
        mapEffectiveSource(effective.source)
      );
      if (!saved) setFreeEmailSaveFailed(true);
    } else {
      recordDownloadEmail(value, product, mapEffectiveSource(effective.source));
    }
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
      promoCode: effective.promoCode || null,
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
            {state === "loading" && (
              <div className="checkout-skeleton" role="status" aria-label="লোড হচ্ছে…">
                <div className="skel skel-title" />
                <div className="skel skel-line" />
                <div className="checkout-layout">
                  <aside className="checkout-side">
                    <div className="panel skel skel-card" />
                    <div className="panel skel skel-card" />
                  </aside>
                  <div className="panel checkout-form checkout-main skel skel-form" />
                </div>
              </div>
            )}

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
                      onChange={(e) => handleEmailChange(e.target.value)}
                      onBlur={handleEmailBlur}
                      placeholder="you@example.com"
                      autoComplete="email"
                      disabled={!!offer}
                    />
                    {offer && (
                      <small style={{ color: "var(--muted)", fontSize: 13 }}>
                        অফারের ইমেইল —{" "}
                        <button
                          className="copy-btn"
                          type="button"
                          onClick={clearOffer}
                        >
                          অফার বাতিল
                        </button>
                      </small>
                    )}
                  </label>
                  {error && (
                    <p className="form-error" role="alert">
                      <IconWarn /> {error}
                    </p>
                  )}
                  <button className="btn btn-pulse" type="submit" disabled={freeMinting}>
                    <span className="btn-arrow">↓</span>{" "}
                    {freeMinting ? "লাইসেন্স কী বানানো হচ্ছে…" : "ফ্রি ডাউনলোড করুন"}
                  </button>
                  <p className="fineprint">
                    আপনার ইমেইলটি অ্যাডমিন প্যানেলে সংরক্ষণ করা হবে।
                  </p>
                </form>
              </>
            )}

            {state === "ready" && product && paid && showFree && freeDone && (
              <div className="order-success-wrap">
                <div className="panel form-ok order-success">
                  <div className="success-check" aria-hidden="true">
                    ✓
                  </div>
                  <h2>ডাউনলোড শুরু হয়েছে</h2>
                  <p>
                    {product.name} ডাউনলোড হচ্ছে। শুরু না হলে{" "}
                    <a href={product.downloadUrl} download>
                      ফাইলটি আবার ডাউনলোড করতে এখানে ক্লিক করুন
                    </a>
                    ।
                  </p>
                  {freeKey && (
                    <div className="free-key-box">
                      <p className="free-key-label"><IconKey /> আপনার লাইসেন্স কী</p>
                      <div className="free-key-row">
                        <code className="free-key-code">{freeKey}</code>
                        <button
                          className="copy-btn"
                          type="button"
                          onClick={copyFreeKey}
                        >
                          {keyCopied ? "✓ কপি হয়েছে" : "কপি"}
                        </button>
                      </div>
                      {freeKeyExisting && (
                        <p className="fineprint" style={{ margin: "8px 0 0" }}>
                          এই কী আগেই আপনার ইমেইলে বানানো ছিল — নতুন করে
                          বানানো হয়নি।
                        </p>
                      )}
                      <p className="free-key-warning" role="alert">
                        <IconWarn /> এটা আপনার লাইসেন্স কী — এখনই সেভ করে রাখুন।
                        প্লাগইন ইনস্টল করে প্রথমবার চালু করার সময়
                        অ্যাক্টিভ করতে এই কী-টি লাগবে।
                      </p>
                      <p className="fineprint" style={{ margin: "8px 0 0" }}>
                        কী-টি হারিয়ে গেলে আপনার ইমেইল ({email}) দিয়ে
                        শামীমের কাছে চাইলে তিনি আবার পাঠাতে পারবেন —
                        কী-টি আপনার ইমেইলের সাথে সংরক্ষণ করা আছে।
                      </p>
                    </div>
                  )}
                  {freeKeyPending && !freeEmailSaveFailed && (
                    <p className="free-key-warning" role="alert">
                      <IconWarn /> লাইসেন্স কী এখনো তৈরি করা যায়নি — আপনার ইমেইল
                      সংরক্ষণ করা হয়েছে, শামীম কী-টি পাঠিয়ে দেবেন।
                      প্লাগইন চালু করার সময় কী-টি লাগবে, তাই কী পাওয়া
                      মাত্র সেভ করে রাখুন।
                    </p>
                  )}
                  {freeKeyPending && freeEmailSaveFailed && (
                    <p className="free-key-warning" role="alert">
                      <IconWarn /> লাইসেন্স কী এখনো তৈরি করা যায়নি, আর আপনার
                      ইমেইলটিও সংরক্ষণ করা যায়নি — কী পেতে শামীমকে
                      আপনার ইমেইল ({email}) জানিয়ে মেসেজ করুন।
                      প্লাগইন চালু করার সময় কী-টি লাগবে।
                    </p>
                  )}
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
              </div>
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

                {discounted && (
                  <p className="campaign-line">
                    <span className="campaign-title"><IconSparkle /> {effective.campaignTitle}</span>
                    <span className="campaign-price">
                      <span className="price-old">{effective.originalPriceText}</span>
                      {priceText}
                      {effective.type === "percent" ? ` (${effective.percent}% ছাড়)` : " — ফ্রি!"}
                    </span>
                    {effective.source === "offer" && (
                      <button
                        className="copy-btn"
                        type="button"
                        onClick={clearOffer}
                      >
                        অফার বাতিল
                      </button>
                    )}
                    {effective.source === "promo" && (
                      <button
                        className="copy-btn"
                        type="button"
                        onClick={clearPromo}
                      >
                        বাতিল
                      </button>
                    )}
                  </p>
                )}

                {/* Two-column checkout: form left, payment + summary
                    right on desktop. The sidebar comes first in the DOM
                    so on mobile the bKash number is seen before the
                    form. The pay card and promo box never carry .reveal
                    (the void bug) — same as before. */}
                <div className="checkout-layout">
                  <aside className="checkout-side">
                    {/* 1 — PAYMENT CARD */}
                    <div className="panel pay-card">
                      <p className="pay-label">১ · bKash (Personal) — টাকা পাঠান</p>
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
                        <IconWarn /> Send Money করুন — Payment বা Cash Out নয়।
                      </p>
                    </div>

                    {/* ORDER SUMMARY */}
                    <div className="panel checkout-summary">
                      <h3>অর্ডারের বিবরণ</h3>
                      <div className="summary-row">
                        <span>প্রোডাক্ট</span>
                        <b>
                          {product.name} {product.version || ""}
                        </b>
                      </div>
                      <div className="summary-row">
                        <span>মূল্য</span>
                        <span>
                          {discounted ? (
                            <>
                              <span className="price-old">
                                {effective.originalPriceText}
                              </span>{" "}
                              {priceText}
                            </>
                          ) : (
                            priceText
                          )}
                        </span>
                      </div>
                      {discounted && (
                        <div className="summary-row">
                          <span>ছাড়</span>
                          <b className="summary-discount">
                            {effective.type === "free"
                              ? "সম্পূর্ণ ফ্রি!"
                              : `${effective.percent}% ছাড়`}
                            {effective.campaignTitle
                              ? ` · ${effective.campaignTitle}`
                              : ""}
                          </b>
                        </div>
                      )}
                      <div className="summary-row summary-total">
                        <span>মোট</span>
                        <b>{priceText}</b>
                      </div>
                      <p className="fineprint">
                        একবারের পেমেন্ট — কোনো সাবস্ক্রিপশন নেই। লাইসেন্স
                        কী ইমেইলে/WhatsApp-এ পাঠানো হবে।
                      </p>
                    </div>

                    {/* PROMO CODE — shows ONLY while the owner has a live
                        promo code switched on in the admin panel; otherwise
                        the box is hidden and buyers never learn codes exist. */}
                    {campaignOnly.priceBdt > 0 && !offer && promoAvailable && (
                      <div className="panel offer-box">
                        <h3>প্রোমো কোড</h3>
                        {!promo ? (
                          <div className="offer-row">
                            <input
                              value={promoCode}
                              onChange={(e) => setPromoCode(e.target.value)}
                              placeholder="যেমন: EID50"
                              autoComplete="off"
                              aria-label="প্রোমো কোড"
                            />
                            <button
                              className="btn"
                              type="button"
                              onClick={applyPromo}
                              disabled={promoChecking}
                            >
                              {promoChecking ? "যাচাই হচ্ছে…" : "প্রয়োগ করুন"}
                            </button>
                          </div>
                        ) : (
                          <p className="offer-ok">
                            ✓ প্রোমো কোড {promo.code} লেগেছে —{" "}
                            {promo.type === "free"
                              ? "সম্পূর্ণ ফ্রি!"
                              : `${promo.percent}% ছাড়`}{" "}
                            <button
                              className="copy-btn"
                              type="button"
                              onClick={clearPromo}
                            >
                              বাতিল
                            </button>
                          </p>
                        )}
                        {promoMsg && <p className="offer-note">{promoMsg}</p>}
                      </div>
                    )}
                  </aside>

                {/* 2 — ORDER FORM */}
                <form
                  className="panel checkout-form checkout-main"
                  onSubmit={handleSubmit}
                  noValidate
                >
                  <h3>২ · আপনার তথ্য দিন</h3>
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
                        onChange={(e) => handleEmailChange(e.target.value)}
                        onBlur={handleEmailBlur}
                        placeholder="you@example.com"
                        autoComplete="email"
                        disabled={!!offer}
                      />
                      {offer && (
                        <small style={{ color: "var(--muted)", fontSize: 13 }}>
                          অফারের ইমেইল —{" "}
                          <button
                            className="copy-btn"
                            type="button"
                            onClick={clearOffer}
                          >
                            অফার বাতিল
                          </button>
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
                      <IconWarn /> {error}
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
                </div>
              </>
            )}

            {state === "ready" && product && paid && order && (
              <div className="order-success-wrap">
                <div className="panel order-success">
                  <div className="success-check" aria-hidden="true">
                    ✓
                  </div>
                  <h2>অর্ডার জমা হয়েছে</h2>
                  <p>
                    আপনার TrxID যাচাই করে ডাউনলোড লিংক আর লাইসেন্স কী
                    WhatsApp-এ বা ইমেইলে পাঠানো হবে। প্লাগইন অ্যাক্টিভ
                    করতে এই কী-টি লাগবে — প্লাগইন খুলে কী-টি বসান।
                  </p>
                  <div className="summary-rows">
                    <div className="summary-row">
                      <span>প্রোডাক্ট</span>
                      <b>{order.productName}</b>
                    </div>
                    <div className="summary-row">
                      <span>মোট</span>
                      <b>{bnDigits(order.amountBdt)} টাকা</b>
                    </div>
                    <div className="summary-row">
                      <span>TrxID</span>
                      <b>{order.trxId}</b>
                    </div>
                  </div>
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
                  <div className="guide-cta order-success-guides">
                    <a className="btn btn-ghost" href="/install-guide">
                      ইনস্টলেশন গাইড দেখুন
                    </a>
                    <a className="btn btn-ghost" href="/user-guide">
                      ব্যবহারের গাইড দেখুন
                    </a>
                  </div>
                  {!firebaseConfigured && (
                    <p className="fineprint">
                      নোট: এই ব্রাউজারে Firebase যুক্ত নেই, তাই অর্ডারটি
                      আপাতত এই ডিভাইসেই সংরক্ষণ করা হয়েছে।
                    </p>
                  )}
                  <p>
                    <a className="btn btn-ghost" href="/#plugins">
                      ← স্টোরে ফিরুন
                    </a>
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
