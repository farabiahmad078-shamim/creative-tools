"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import SiteHeader from "../../components/SiteHeader";
import SiteFooter from "../../components/SiteFooter";
import AnnouncementBar from "../../components/AnnouncementBar";
import { IconSparkle } from "../../components/icons";
import { fetchCampaigns, fetchProductBySlug, getEffectivePrice, isPaidProduct, mapEffectiveSource, recordDownloadEmail } from "../../../lib/products";
import { firebaseConfigured } from "../../../lib/firebase";

/* Generic product page — renders any product the admin adds in
   Firestore. /plugins/creative-shelf is a separate static page and
   always wins for that slug; this page handles everything else. */
export default function ProductDetail() {
  const params = useParams();
  const slug = params?.slug;
  const [product, setProduct] = useState(null);
  const [state, setState] = useState("loading"); // loading | ready | missing
  const [campaigns, setCampaigns] = useState([]);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let alive = true;
    fetchProductBySlug(slug).then((p) => {
      if (!alive) return;
      if (p) {
        setProduct(p);
        setState("ready");
      } else {
        setState("missing");
      }
    });
    fetchCampaigns().then((list) => {
      if (alive) setCampaigns(list);
    });
    return () => {
      alive = false;
    };
  }, [slug]);

  /* Live campaign (if any) decides the shown price. */
  const effective = getEffectivePrice(product, campaigns);
  const priceText = effective.priceText;
  const discounted = effective.type !== "normal";
  /* A paid product ALWAYS goes through checkout — even when an
     offer makes it free right now. The checkout mints the buyer's
     license key (POST /api/free-license); the email-download form
     below does not, so a free-via-offer paid product must never
     fall through to it. Only a genuinely free product uses the
     email-download form. */
  const paid = isPaidProduct(product);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("ct-email");
      if (saved) setEmail(saved);
    } catch {
      // localStorage may be unavailable; the download still works.
    }
  }, []);

  function handleDownload(e) {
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
    /* Save the email to Firestore when configured — best effort,
       never blocks the download. The source tag says how this free
       download happened (campaign / free product). */
    recordDownloadEmail(value, product, mapEffectiveSource(effective.source));
    setDone(true);
    const a = document.createElement("a");
    a.href = product.downloadUrl;
    a.download = "";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  return (
    <>
      <AnnouncementBar campaigns={campaigns} href="#download" productSlug={slug} />
      <SiteHeader />
      <main>
        {state === "loading" && (
          <section className="section">
            <div className="wrap">
              <p className="section-sub">লোড হচ্ছে…</p>
            </div>
          </section>
        )}

        {state === "missing" && (
          <section className="section">
            <div className="wrap">
              <p className="kicker">পাওয়া যায়নি</p>
              <h2>এই প্লাগইনটি খুঁজে পাওয়া যায়নি</h2>
              <p className="section-sub">
                ঠিকানাটি ভুল হতে পারে, বা প্রোডাক্টটি আর স্টোরে নেই।
              </p>
              <p>
                <a className="btn btn-ghost" href="/#plugins">
                  ← সব প্লাগইন দেখুন
                </a>
              </p>
            </div>
          </section>
        )}

        {state === "ready" && product && (
          <>
            {/* HERO */}
            <section className="hero">
              <div className="wrap hero-grid">
                <div>
                  <a className="back-link" href="/#plugins">← সব প্লাগইন</a>
                  <span className="pill">
                    <b>{discounted ? effective.campaignTitle : product.badge || priceText || "নতুন"}</b> — {product.name}{" "}
                    {product.version || ""}
                    {discounted && (
                      <>
                        {" "}·{" "}
                        <span className="price-old">{effective.originalPriceText}</span>
                        {priceText}
                      </>
                    )}
                  </span>
                  <div className="hero-product">
                    {product.logoUrl && (
                      <img src={product.logoUrl} alt={`${product.name} লোগো`} width={56} height={56} />
                    )}
                    <div>
                      <b>{product.name}</b>
                      <span>{product.versionLine || product.version || ""}</span>
                    </div>
                  </div>
                  <h1>{product.tagline || product.name}</h1>
                  <p className="lede">{product.description || ""}</p>
                  <div className="hero-cta">
                    {paid ? (
                      <a className="btn btn-pulse" href={`/plugins/${product.slug}/checkout`}>
                        {effective.priceBdt > 0 ? (
                          `কিনুন — ${priceText}`
                        ) : (
                          <>
                            <span className="btn-arrow">↓</span> ফ্রি ডাউনলোড
                          </>
                        )}
                      </a>
                    ) : (
                      <a className="btn btn-pulse" href="#download">
                        <span className="btn-arrow">↓</span> {product.name} ডাউনলোড করুন
                        {priceText && priceText !== "ফ্রি" ? ` — ${priceText}` : ""}
                      </a>
                    )}
                    <a className="btn btn-ghost" href="#features">
                      ফিচারগুলো দেখুন
                    </a>
                  </div>
                  {discounted && (
                    <p className="campaign-line">
                      <span className="campaign-title"><IconSparkle /> {effective.campaignTitle}</span>
                      <span className="campaign-price">
                        <span className="price-old">{effective.originalPriceText}</span>
                        {priceText}
                        {effective.type === "percent" ? ` (${effective.percent}% ছাড়)` : " — ফ্রি!"}
                      </span>
                    </p>
                  )}
                  {product.meta && (
                    <p className="trust">
                      <b>{product.meta}</b>
                    </p>
                  )}
                </div>

                <figure className="hero-img reveal" aria-label={`${product.name}-এর প্রিভিউ`}>
                  <img
                    src={product.imageUrl || "/images/hero-panel.jpg"}
                    alt={`${product.name} — প্রিভিউ`}
                    width={1920}
                    height={1280}
                  />
                  <figcaption>{product.name} — প্রিভিউ</figcaption>
                </figure>
              </div>
            </section>

            {/* FEATURES */}
            <section className="section" id="features">
              <div className="wrap">
                <p className="kicker reveal">ফিচার</p>
                <h2 className="reveal">{product.name}-এ যা যা আছে</h2>
                <div className="features-grid">
                  {(product.features || []).map((feature, i) => (
                    <article className="feature-card reveal" key={feature}>
                      <div className="feature-body">
                        <span className="feature-num">{String(i + 1).padStart(2, "০")}</span>
                        <h3>{feature}</h3>
                      </div>
                    </article>
                  ))}
                  {(!product.features || product.features.length === 0) && (
                    <p className="section-sub">এই প্রোডাক্টের ফিচারের তালিকা এখনো যোগ করা হয়নি।</p>
                  )}
                </div>
              </div>
            </section>

            {/* DOWNLOAD */}
            <section className="section" id="download" style={{ paddingTop: 0 }}>
              <div className="wrap">
                <div className="download-box reveal">
                  <div>
                    <p className="kicker">
                      {paid
                        ? discounted
                          ? `${effective.campaignTitle} — ${priceText}`
                          : `কিনুন — ${priceText}`
                        : "ডাউনলোড"}
                    </p>
                    <h2>
                      {product.name} {product.version || ""} নিন
                    </h2>
                    <p>{product.description || ""}</p>
                    {paid ? (
                      <p className="fineprint">
                        {effective.priceBdt > 0 ? (
                          <>
                            bKash-এ Send Money করে অর্ডার করুন — TrxID যাচাই করে
                            ডাউনলোড লিংক WhatsApp-এ বা ইমেইলে পাঠানো হবে।
                          </>
                        ) : (
                          <>
                            এখন ফ্রি — ইমেইল দিলেই ডাউনলোড শুরু হবে, কোনো পেমেন্ট
                            লাগবে না। লাইসেন্স কী-ও সাথে সাথে পাবেন।
                          </>
                        )}
                        {discounted && (
                          <>
                            {" "}
                            এখন {effective.campaignTitle} চলছে —{" "}
                            <span className="price-old">{effective.originalPriceText}</span>
                            {priceText}।
                          </>
                        )}
                      </p>
                    ) : (
                      <p className="fineprint">
                        ডাউনলোড এখনই শুরু হবে। নতুন ভার্সনের খবর পেতে ইমেইল
                        দিন।
                        {firebaseConfigured
                          ? " আপনার ইমেইলটি অ্যাডমিন প্যানেলে সংরক্ষণ করা হবে — নতুন ভার্সনের খবর জানাতেই শুধু ব্যবহার করা হবে।"
                          : " আপনার ইমেইল আপাতত শুধু এই ব্রাউজারেই সংরক্ষণ করা হয় — এই পেজ থেকে কোনো ইমেইল পাঠানো হয় না।"}
                      </p>
                    )}
                  </div>
                  <div>
                    {paid ? (
                      <>
                        <a
                          className="btn btn-pulse"
                          href={`/plugins/${product.slug}/checkout`}
                          style={{ width: "100%", justifyContent: "center" }}
                        >
                          {effective.priceBdt > 0 ? (
                            `কিনুন — ${priceText}`
                          ) : (
                            <>
                              <span className="btn-arrow">↓</span> ফ্রি ডাউনলোড
                            </>
                          )}
                        </a>
                      </>
                    ) : (
                    <form onSubmit={handleDownload} noValidate>
                      <label htmlFor="ct-email" style={{ fontWeight: 700, fontSize: 14 }}>
                        আপনার ইমেইল
                      </label>
                      <div className="form-row">
                        <input
                          id="ct-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          autoComplete="email"
                        />
                        <button className="btn btn-pulse" type="submit">
                          <span className="btn-arrow">↓</span> ডাউনলোড
                        </button>
                      </div>
                      {error && <p className="form-error">{error}</p>}
                      {done && (
                        <div className="form-ok">
                          আপনার ডাউনলোড শুরু হয়েছে। শুরু না হলে{" "}
                          <a href={product.downloadUrl} download>
                            ফাইলটি আবার ডাউনলোড করতে এখানে ক্লিক করুন
                          </a>
                          ।
                          <p style={{ margin: "10px 0 0", color: "var(--muted)" }}>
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
                        </div>
                      )}
                    </form>
                    )}
                    <p className="fineprint">
                      {priceText ? `${priceText} · ` : ""}
                      {product.meta || ""}
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>
      <SiteFooter showGuides />
    </>
  );
}
