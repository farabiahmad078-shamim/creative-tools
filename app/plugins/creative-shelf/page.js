"use client";

import { useEffect, useRef, useState } from "react";

import SiteHeader from "../../components/SiteHeader";
import SiteFooter from "../../components/SiteFooter";
import CountUp from "../../components/CountUp";
import Marquee from "../../components/Marquee";
import AnnouncementBar from "../../components/AnnouncementBar";
import OfferCountdown from "../../components/OfferCountdown";
import { IconSparkle } from "../../components/icons";
import {
  BUILT_IN_PRODUCT,
  bestLiveCampaign,
  fetchCampaigns,
  fetchProductBySlug,
  getEffectivePrice,
} from "../../../lib/products";

/* Creative Shelf is a paid product (৳৪৯, manual bKash) — there is no
   free download form on this page anymore. Buying happens at
   /plugins/creative-shelf/checkout; the download link is sent after
   the TrxID is verified. */

export default function Home() {
  /* Live campaign (if any) decides the shown price — without one the
     base price ৳৪৯ stands. */
  /* Live product from Firestore (built-in first paint, same as the
     checkout) — an admin price change must reach this page too;
     the old code priced everything from the built-in fallback. */
  const [product, setProduct] = useState(BUILT_IN_PRODUCT);
  const [campaigns, setCampaigns] = useState([]);
  const promoVideoRef = useRef(null);
  const [promoPlaying, setPromoPlaying] = useState(false);
  const [promoBtnHover, setPromoBtnHover] = useState(false);
  useEffect(() => {
    let alive = true;
    fetchCampaigns().then((list) => {
      if (alive) setCampaigns(list);
    });
    fetchProductBySlug(BUILT_IN_PRODUCT.slug).then((p) => {
      if (alive && p) setProduct(p);
    });
    return () => {
      alive = false;
    };
  }, []);
  const effective = getEffectivePrice(product, campaigns);
  const priceText = effective.priceText;
  const discounted = effective.type !== "normal";
  /* The winning live campaign (if any) — its end date drives the
     countdown below. */
  const liveCampaign = bestLiveCampaign(product, campaigns);

  return (
    <>
      <AnnouncementBar campaigns={campaigns} href="#download" productSlug={BUILT_IN_PRODUCT.slug} />
      <SiteHeader />

      <main>
        {/* HERO — Creative Shelf only */}
        <section className="hero detail-hero">
          <div className="wrap hero-grid">
            <div>
              <a className="back-link" href="/#plugins">← সব প্লাগইন</a>
              <span className="pill">
                <b>{discounted ? effective.campaignTitle : "নতুন"}</b> — Creative
                Shelf ·{" "}
                {discounted ? (
                  <>
                    <span className="price-old">{effective.originalPriceText}</span>
                    মাত্র {priceText}
                  </>
                ) : (
                  `মাত্র ${priceText}`
                )}
              </span>
              <div className="hero-product">
                <img
                  src="/creative-shelf-logo.png"
                  alt="Creative Shelf লোগো"
                  width={56}
                  height={56}
                />
                <div>
                  <b>Creative Shelf</b>
                  <span>Premiere Pro + After Effects</span>
                </div>
              </div>
              <h1>
                আপনার SFX, ভিডিও আর নোট — সব এখন{" "}
                <span className="grad">Premiere Pro আর After Effects-এর ভেতরেই।</span>
              </h1>
              <p className="lede">
                Creative Shelf হলো Premiere Pro আর After Effects-এর ভেতরে
                থাকা একটি প্যানেল। সাউন্ড এফেক্ট, বি-রোল, অ্যাসেট, নোট আর LUT কালার প্রিভিউ —
                সব এক শেলফে। ফোল্ডার লিংক করুন, কালেকশন সাজান, আর টাইমলাইন
                না ছেড়েই কাজ করুন।{" "}
                {discounted ? (
                  <>
                    এখন <span className="price-old">{effective.originalPriceText}</span>{" "}
                    <b>{priceText}</b> — {effective.campaignTitle} চলছে!
                  </>
                ) : (
                  <>মাত্র {priceText} — একবার কিনলেই চিরদিনের।</>
                )}{" "}
                অ্যাকাউন্ট বা সাবস্ক্রিপশন লাগে না।
              </p>
              <div className="hero-cta">
                <a className="btn btn-pulse" href="/plugins/creative-shelf/checkout">
                  {effective.priceBdt > 0 ? (
                    `কিনুন — ${priceText}`
                  ) : (
                    <>
                      <span className="btn-arrow">↓</span> ফ্রি ডাউনলোড
                    </>
                  )}
                </a>
                <a className="btn btn-ghost" href="#features">
                  ফিচারগুলো দেখুন
                </a>
              </div>
              {discounted && (
                <>
                  <p className="campaign-line">
                    <span className="campaign-title"><IconSparkle /> {effective.campaignTitle}</span>
                    <span className="campaign-price">
                      <span className="price-old">{effective.originalPriceText}</span>
                      {priceText}
                      {effective.type === "percent" ? ` (${effective.percent}% ছাড়)` : " — ফ্রি!"}
                    </span>
                  </p>
                  <OfferCountdown endsAt={liveCampaign?.endsAt} className="offer-countdown-block" />
                </>
              )}
              <p className="trust">
                <b>Windows</b> · Premiere Pro + After Effects ·{" "}
                {discounted ? (
                  <>
                    <span className="price-old">{effective.originalPriceText}</span>{" "}
                    <b>{priceText}</b> · {effective.campaignTitle}
                  </>
                ) : (
                  <>
                    <b>মাত্র {priceText}</b> — একবারের পেমেন্ট
                  </>
                )}{" "}
              </p>
            </div>

            {/* PROMO VIDEO — in the hero slot (swapped with the poster card,
                which now sits below the stats). Hosted as a GitHub Release
                asset, poster first, loads only on play */}
            <div id="video">
              <p className="kicker">ভিডিও</p>
              <h2 style={{ fontFamily: '"Raleway", "UN Bangla", sans-serif', fontWeight: 700, fontSize: "clamp(24px, 3vw, 32px)", lineHeight: 1.35, margin: "8px 0 10px" }}>
                ভিডিওতে দেখে নিন — Creative Shelf-এ কী কী ফিচার আছে
              </h2>
              <p className="section-sub" style={{ marginBottom: 20 }}>
                প্লে চাপলেই দেখতে পাবেন প্যানেলটা কীভাবে কাজ করে।
              </p>
              <div style={{ maxWidth: 520, margin: "0 auto", position: "relative" }}>
                <video
                  ref={promoVideoRef}
                  controls
                  preload="none"
                  playsInline
                  onPlay={() => setPromoPlaying(true)}
                  onPause={() => setPromoPlaying(false)}
                  onEnded={() => setPromoPlaying(false)}
                  poster="https://github.com/farabiahmad078-shamim/creative-tools/releases/download/promo/promo-poster.jpg"
                  style={{
                    width: "100%",
                    aspectRatio: "4 / 5",
                    display: "block",
                    borderRadius: 20,
                    border: "1px solid var(--border)",
                    boxShadow: "0 24px 60px rgba(0,0,0,.18)",
                    background: "#0b0618",
                    objectFit: "cover",
                  }}
                >
                  <source
                    src="https://github.com/farabiahmad078-shamim/creative-tools/releases/download/promo/creative-shelf-promo.mp4"
                    type="video/mp4"
                  />
                </video>
                {!promoPlaying && (
                  <button
                    type="button"
                    aria-label="ভিডিও চালু করুন"
                    onClick={() => promoVideoRef.current && promoVideoRef.current.play()}
                    onMouseEnter={() => setPromoBtnHover(true)}
                    onMouseLeave={() => setPromoBtnHover(false)}
                    style={{
                      position: "absolute",
                      top: "50%",
                      left: "50%",
                      transform: `translate(-50%, -50%) scale(${promoBtnHover ? 1.08 : 1})`,
                      transition: "transform .18s ease",
                      width: "clamp(60px, 14vw, 68px)",
                      height: "clamp(60px, 14vw, 68px)",
                      borderRadius: "50%",
                      border: "none",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "linear-gradient(135deg, #7B5CF0, #5B3DF0)",
                      boxShadow: "0 10px 30px rgba(91,61,240,.45)",
                      padding: 0,
                    }}
                  >
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="#fff" aria-hidden="true" style={{ marginLeft: 3 }}>
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* FEATURE MARQUEE — rayhan-style drifting band under the hero */}
        <Marquee />

        {/* STATS */}
        <section className="stats">
          <div className="wrap stats-grid">
            <div className="stat">
              <b><CountUp value={2} /></b>
              <span>টি Adobe অ্যাপ — Premiere Pro + After Effects</span>
            </div>
            <div className="stat">
              <b><CountUp value={7} /></b>
              <span>টি মূল ফিচার — এক শেলফে সবকিছু</span>
            </div>
            <div className="stat">
              <b>{priceText}</b>
              <span>একবারের পেমেন্ট · Creative Shelf</span>
            </div>
            <div className="stat">
              <b>Windows</b>
              <span>Windows 10 / 11</span>
            </div>
          </div>
        </section>

        {/* POSTER CARD — swapped down here; the promo video now sits in
            the hero slot above */}
        <section className="section" style={{ paddingBottom: 0 }}>
          <div className="wrap">
            <figure
              className="hero-img reveal"
              style={{ maxWidth: 860, margin: "0 auto" }}
              aria-label="Premiere Pro-র ভেতরে Creative Shelf প্যানেলের প্রিভিউ"
            >
              <img
                src="/images/hero-panel.jpg"
                alt="Premiere Pro-র ভেতরে Creative Shelf প্যানেল — অডিও আর ভিডিও কার্ডের শেলফ"
                width={1920}
                height={1280}
                loading="lazy"
              />
              <figcaption>
                Creative Shelf প্যানেল — Adobe-র ভেতরেই আপনার পুরো লাইব্রেরি
              </figcaption>
            </figure>
          </div>
        </section>

        {/* FEATURES — 7 blocks, Creative Shelf only */}
        <section className="section" id="features">
          <div className="wrap">
            <p className="kicker reveal">ফিচার</p>
            <h2 className="reveal">এক শেলফে এডিটের সবকিছু</h2>
            <p className="section-sub reveal">
              Creative Shelf-এ যা যা আছে — আর কীভাবে ব্যবহার করবেন, সহজ করে
              দেখুন।
            </p>

            <div className="features-grid">
              <article className="feature-card reveal reveal-d1">
                <div className="feature-img">
                  <img
                    src="/images/sfx.jpg"
                    alt="SFX লাইব্রেরি — ওয়েভফর্ম কার্ড আর প্লে বাটন"
                    width={1920}
                    height={1280}
                    loading="lazy"
                  />
                </div>
                <div className="feature-body">
                  <span className="feature-num">০১</span>
                  <span className="feature-tag">SFX · Premiere Pro</span>
                  <h3>SFX লাইব্রেরি</h3>
                  <p>
                    আপনার সব সাউন্ড এফেক্ট এক জায়গায়। Add SFX Folder
                    চাপলেই Explorer উইন্ডো খুলবে — ফোল্ডার বেছে নিলেই সব
                    সাউন্ড লিংক হয়ে যাবে; কার্ডে ক্লিক করে ব্যবহারের আগেই
                    অডিও শুনে নিন।
                  </p>
                  <p>
                    ভালো লাগলে + Add চাপুন — সাউন্ডটি টাইমলাইনের A3 ট্র্যাকে,
                    ঠিক প্লেহেডের জায়গায় বসে যাবে।
                  </p>
                </div>
              </article>

              <article className="feature-card reveal reveal-d2">
                <div className="feature-img">
                  <img
                    src="/images/collections.jpg"
                    alt="V-Roll কালেকশন — ফোল্ডার আর ভিডিও কার্ডের গ্রিড"
                    width={1920}
                    height={1280}
                    loading="lazy"
                  />
                </div>
                <div className="feature-body">
                  <span className="feature-num">০২</span>
                  <span className="feature-tag">V-Roll / B-Roll · কালেকশন</span>
                  <h3>V-Roll / B-Roll কালেকশন</h3>
                  <p>
                    বি-রোল খুঁজতে আর ফোল্ডারে ফোল্ডারে ঘুরতে হবে না। Add
                    V-Roll Folder চাপলেই Explorer উইন্ডো খুলবে — ফোল্ডার
                    বেছে নিলেই সব ক্লিপ লিংক হয়ে যাবে; বা Choose Files
                    দিয়ে বেছে বেছে নিজের কালেকশন বানান।
                  </p>
                  <p>
                    Ctrl / Shift দিয়ে একসাথে অনেক ক্লিপ সিলেক্ট করুন, ড্র্যাগ
                    করুন। + Add দিলে ক্লিপ উপরের ফাঁকা জায়গায় বসে — নিচের
                    ফুটেজ ওভাররাইট হয় না।
                  </p>
                </div>
              </article>

              <article className="feature-card reveal reveal-d3">
                <div className="feature-img">
                  <img
                    src="/images/lumetri.jpg"
                    alt="Lumetri Preview — LUT কার্ড আর Before/After প্রিভিউ"
                    width={1920}
                    height={1280}
                    loading="lazy"
                  />
                </div>
                <div className="feature-body">
                  <span className="feature-num">০৩</span>
                  <span className="feature-tag">Lumetri · Premiere Pro</span>
                  <h3>Lumetri Preview</h3>
                  <p>
                    LUT-এর preview আগেই দেখে নিন, পছন্দ হলে এক ক্লিকেই
                    ফুটেজে কালার অ্যাপ্লাই করুন।
                  </p>
                  <p>
                    Lumetri ট্যাব খুলুন — LUT কার্ডে হোভার করলেই Before/After
                    প্রিভিউতে ফুটেজের রঙ বদলে যাবে। পছন্দ হলে Apply চাপুন,
                    এক ক্লিকেই ফুটেজে কালার বসবে।
                  </p>
                </div>
              </article>

              <article className="feature-card reveal reveal-d4">
                <div className="feature-visual">
                  <div className="grad-strip">
                    <span className="grad-chip"><i className="sw sw-arctic" />Arctic Focus</span>
                    <span className="grad-chip"><i className="sw sw-aurora" />Aurora Signal</span>
                    <span className="grad-chip"><i className="sw sw-graphite" />Graphite Fade</span>
                    <span className="grad-chip"><i className="sw sw-mango" />Mango Light</span>
                    <span className="grad-chip"><i className="sw sw-midnight" />Midnight Violet</span>
                    <span className="grad-chip"><i className="sw sw-ocean" />Ocean Pulse</span>
                    <span className="grad-chip"><i className="sw sw-rose" />Rose Steel</span>
                    <span className="grad-chip"><i className="sw sw-sunset" />Sunset Ember</span>
                  </div>
                </div>
                <div className="feature-body">
                  <span className="feature-num">০৪</span>
                  <span className="feature-tag">After Effects · Text FX</span>
                  <h3>Text FX ও Gradient স্যাম্পল</h3>
                  <p>
                    After Effects প্যানেলে Text FX, Text Style আর Text Preset
                    ট্যাব আছে — লেখার স্টাইল সাজাতে আলাদা করে কিছু খুলতে হয়
                    না। Add Text FX Folder চাপলেই Explorer উইন্ডো খুলবে —
                    FFX প্রিসেটের ফোল্ডার বেছে নিলেই সব প্রিসেট লিংক হয়ে
                    যাবে।
                  </p>
                  <p>
                    সঙ্গে ৮টি তৈরি গ্রেডিয়েন্ট স্যাম্পল — Arctic Focus, Sunset
                    Ember, Midnight Violet-সহ — দেখে এক ক্লিকে ব্যবহার করুন।
                  </p>
                </div>
              </article>

              <article className="feature-card reveal reveal-d5">
                <div className="feature-img">
                  <img
                    src="/images/hero-panel.jpg"
                    alt="Assets শেলফ — অডিও আর ভিডিও কার্ড একসাথে"
                    width={1920}
                    height={1280}
                    loading="lazy"
                  />
                </div>
                <div className="feature-body">
                  <span className="feature-num">০৫</span>
                  <span className="feature-tag">Assets · ফোল্ডার লিংক</span>
                  <h3>Assets — ফাইল কপি নয়, শুধু লিংক</h3>
                  <p>
                    Add Assets Folder চাপলেই Explorer উইন্ডো খুলবে — ফোল্ডার
                    বেছে নিলেই সব ফাইল লিংক হয়ে যাবে; বা কালেকশন বানিয়ে
                    নির্দিষ্ট ফাইল বেছে নিন। Windows Explorer থেকে ফাইল টেনে
                    এনে প্যানেলে ফেললেই যোগ হয়ে যায়।
                  </p>
                  <p>
                    আসল ফাইলের শুধু ঠিকানাটা সংরক্ষণ হয় — ফাইল কখনো প্যানেলে
                    কপি হয় না।
                  </p>
                </div>
              </article>

              <article className="feature-card reveal reveal-d6">
                <div className="feature-img">
                  <img
                    src="/images/notes-gradients.jpg"
                    alt="Creative Notes আর গ্রেডিয়েন্ট স্যাম্পল"
                    width={1920}
                    height={1280}
                    loading="lazy"
                  />
                </div>
                <div className="feature-body">
                  <span className="feature-num">০৬</span>
                  <span className="feature-tag">Creative Notes · দুই অ্যাপে একই</span>
                  <h3>Creative Notes — দুই অ্যাপে একই নোট</h3>
                  <p>
                    আইডিয়াটা মাথায় এলেই লিখে রাখুন। Premiere Pro আর After
                    Effects — দুই প্যানেলেই একই নোট দেখা যায়।
                  </p>
                  <p>
                    নোট একটি JSON ফাইল হিসেবে আপনার পছন্দের যেকোনো ফোল্ডারে
                    থাকে। রং বদলানো যায়, শব্দ আর অক্ষরের সংখ্যা দেখা যায়,
                    আর সব পরিবর্তন নিজে থেকেই সংরক্ষণ হয়।
                  </p>
                </div>
              </article>

              <article className="feature-card reveal reveal-d1">
                <div className="feature-visual">
                  <div className="star-visual">
                    <span className="star-big" aria-hidden="true">★</span>
                    <span className="star-chip">ফেভারিট</span>
                    <span className="relink-chip">Auto Relink · On</span>
                  </div>
                  <p className="feature-visual-note">
                    হলুদ তারকা — প্রিয় আইটেম · Auto Relink — সরানো ফাইল নিজে
                    থেকেই খুঁজে নেয়
                  </p>
                </div>
                <div className="feature-body">
                  <span className="feature-num">০৭</span>
                  <span className="feature-tag">Favorites · Auto Relink</span>
                  <h3>Favorites + Auto Relink</h3>
                  <p>
                    প্রিয় জিনিসটা সবসময় হাতের কাছে। যেকোনো আইটেমে হলুদ
                    তারকা দিন; পুরো ফোল্ডারে তারকা দিলে ফোল্ডারটাই পিন হয়ে
                    যায়।
                  </p>
                  <p>
                    ফাইল অন্য জায়গায় সরিয়ে নিলেও Auto Relink নাম আর সাইজ
                    মিলিয়ে নিজে থেকেই আবার খুঁজে নেয়। আর পিসি থেকে কোনো লিংক
                    করা ফোল্ডার মুছে গেলে প্যানেল থেকে সেটি নিজে থেকেই সরে
                    যায়।
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* USAGE GUIDE — short workflows per feature */}
        <section className="section" id="usage">
          <div className="wrap">
            <p className="kicker reveal">ব্যবহারের গাইড</p>
            <h2 className="reveal">কিভাবে ব্যবহার করবেন</h2>
            <p className="section-sub reveal">
              প্রতিটি ফিচারের ছোট্ট কাজের ধাপ — টাইমলাইন না ছেড়েই।
            </p>
            <div className="guide-grid">
              <article className="guide-card reveal reveal-d1">
                <span className="feature-num">০১</span>
                <span className="feature-tag">SFX</span>
                <h3>SFX — শুনে তারপর বসান</h3>
                <ol>
                  <li><b>Add SFX Folder</b> চাপুন — Windows Explorer উইন্ডো খুলবে, সেখানে সাউন্ডের ফোল্ডারটি বেছে নিন; ভেতরের সব সাউন্ড নিজে থেকে লিংক হয়ে যাবে।</li>
                  <li>কার্ডে ক্লিক করে ব্যবহারের আগেই অডিও শুনে নিন।</li>
                  <li><b>+ Add</b> চাপুন — সাউন্ড A3 ট্র্যাকে, ঠিক প্লেহেডের জায়গায় বসবে।</li>
                </ol>
              </article>
              <article className="guide-card reveal reveal-d2">
                <span className="feature-num">০২</span>
                <span className="feature-tag">V-Roll / B-Roll</span>
                <h3>V-Roll — কালেকশন থেকে ক্লিপ</h3>
                <ol>
                  <li><b>Add V-Roll Folder</b> চাপুন — Explorer উইন্ডো খুলবে, ভিডিওর ফোল্ডারটি বেছে নিন; ভেতরের সব ক্লিপ নিজে থেকে লিংক হয়ে যাবে। কালেকশন চাইলে <b>Choose Files</b> দিয়ে নির্দিষ্ট ভিডিও বেছে নিন।</li>
                  <li><b>Ctrl / Shift</b> দিয়ে একসাথে অনেক ক্লিপ সিলেক্ট করুন, বা মার্কি দিয়ে টেনে ধরুন।</li>
                  <li>ড্র্যাগ করুন, বা <b>+ Add</b> দিন — ক্লিপ উপরের ফাঁকা জায়গায় বসবে, নিচের ফুটেজ ওভাররাইট হবে না।</li>
                </ol>
              </article>
              <article className="guide-card reveal reveal-d3">
                <span className="feature-num">০৩</span>
                <span className="feature-tag">Lumetri Preview</span>
                <h3>Lumetri — LUT দেখে তারপর বসান</h3>
                <ol>
                  <li>Premiere Pro প্যানেলে <b>Lumetri</b> ট্যাব খুলুন — LUT কার্ডগুলো দেখা যাবে।</li>
                  <li>LUT কার্ডে <b>হোভার করুন</b> — Before/After প্রিভিউতে ফুটেজের রঙ বদলে যাবে; LUT-এর preview আগেই দেখে নিন।</li>
                  <li>পছন্দ হলে <b>Apply</b> চাপুন — এক ক্লিকেই ফুটেজে কালার বসবে।</li>
                </ol>
              </article>
              <article className="guide-card reveal reveal-d4">
                <span className="feature-num">০৪</span>
                <span className="feature-tag">After Effects</span>
                <h3>Text FX ও গ্রেডিয়েন্ট</h3>
                <ol>
                  <li><b>Add Text FX Folder</b> চাপুন — Explorer উইন্ডো খুলবে, FFX প্রিসেটের ফোল্ডারটি বেছে নিন; সব প্রিসেট নিজে থেকে লিংক হয়ে যাবে।</li>
                  <li>প্রিসেটে ক্লিক করে প্রিভিউ দেখুন, তারপর এক ক্লিকে সিলেক্ট করা লেয়ারে বসান। Text Style আর Text Preset ট্যাবেও একইভাবে ফোল্ডার লিংক করুন।</li>
                  <li>Arctic Focus, Sunset Ember, Midnight Violet-সহ সব স্যাম্পল তৈরি আছে।</li>
                </ol>
              </article>
              <article className="guide-card reveal reveal-d5">
                <span className="feature-num">০৫</span>
                <span className="feature-tag">Assets</span>
                <h3>Assets — লিংক, কপি নয়</h3>
                <ol>
                  <li><b>Add Assets Folder</b> চাপুন — Explorer উইন্ডো খুলবে, ফোল্ডারটি বেছে নিন; ভেতরের সব ফাইল নিজে থেকে লিংক হয়ে যাবে। কালেকশনে নির্দিষ্ট ফাইল চাইলে <b>Choose Files</b> ব্যবহার করুন।</li>
                  <li>Windows Explorer থেকে ফাইল টেনে এনে প্যানেলে ফেলুন।</li>
                  <li>আসল ফাইলের শুধু ঠিকানাটা থাকে — ফাইল কখনো কপি হয় না।</li>
                </ol>
              </article>
              <article className="guide-card reveal reveal-d6">
                <span className="feature-num">০৬</span>
                <span className="feature-tag">Creative Notes</span>
                <h3>নোট — দুই অ্যাপে একই</h3>
                <ol>
                  <li>Notes খুলে ফোল্ডার বাছুন — Explorer উইন্ডো খুলবে, ফোল্ডারটি বেছে নিলেই সেখানে নোটের ফাইল তৈরি হয়ে যাবে।</li>
                  <li>আইডিয়া লিখুন — রং বদলান, শব্দ আর অক্ষরের সংখ্যা দেখুন।</li>
                  <li>সব নিজে থেকেই সংরক্ষণ হয়; Premiere Pro আর After Effects — দুই প্যানেলেই একই নোট।</li>
                </ol>
              </article>
              <article className="guide-card reveal reveal-d1">
                <span className="feature-num">০৭</span>
                <span className="feature-tag">Favorites · Auto Relink</span>
                <h3>ফেভারিট আর Auto Relink</h3>
                <ol>
                  <li>প্রিয় আইটেমে <b>হলুদ তারকা</b> দিন; ফোল্ডারে তারকা দিলে পুরো ফোল্ডার পিন হয়।</li>
                  <li><b>All / Favorites</b> ফিল্টার আর সার্চ বাক্স দিয়ে খুঁজুন।</li>
                  <li>ফাইল সরিয়ে নিলেও Auto Relink নাম আর সাইজ মিলিয়ে নিজে থেকে খুঁজে নেয়।</li>
                </ol>
              </article>
            </div>
            <p className="guide-more reveal">
              <a className="btn btn-ghost" href="/user-guide">
                বিস্তারিত গাইড পড়ুন →
              </a>
            </p>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="section" id="how" style={{ background: "var(--bg-2)" }}>
          <div className="wrap">
            <p className="kicker reveal">কীভাবে কাজ করে</p>
            <h2 className="reveal">ডাউনলোড থেকে এডিট — মিনিটেই</h2>
            <p className="section-sub reveal">
              কেনার পর TrxID যাচাই করে ডাউনলোড লিংক আর লাইসেন্স কী
              WhatsApp-এ বা ইমেইলে পাঠানো হবে — প্রথমবার প্লাগইন খুলে কী-টি বসালেই চলবে।
            </p>
            <div className="steps">
              <div className="step reveal reveal-d1">
                <div className="step-num">১</div>
                <h3>অর্ডার করুন</h3>
                <p>
                  bKash-এ {priceText} Send Money করে নাম, মোবাইল, ইমেইল আর TrxID
                  দিন — যাচাই করে ডাউনলোড লিংক পাঠানো হবে।
                </p>
              </div>
              <div className="step reveal reveal-d2">
                <div className="step-num">২</div>
                <h3>Adobe অ্যাপ বন্ধ করে ইনস্টলার চালান</h3>
                <p>
                  Premiere Pro আর After Effects পুরোপুরি বন্ধ করুন, তারপর
                  জিপের ভেতরের Setup.exe চালিয়ে Install বেছে নিন।
                </p>
              </div>
              <div className="step reveal reveal-d3">
                <div className="step-num">৩</div>
                <h3>Adobe-তে খুলুন</h3>
                <p>
                  Premiere Pro বা After Effects খুলে যান Window &gt;
                  Extensions &gt; Creative Shelf-এ। আপনার শেলফ প্রস্তুত।
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* INSTALL GUIDE — steps from the real guide */}
        <section className="section" id="install">
          <div className="wrap">
            <p className="kicker reveal">ইনস্টলেশন গাইড</p>
            <h2 className="reveal">ইনস্টল করবেন যেভাবে</h2>
            <p className="section-sub reveal">
              জিপের ভেতরের বাংলায় লেখা গাইডের ধাপগুলোই — এখানে সংক্ষেপে।
            </p>
            <div className="install-grid">
              <div className="panel reveal">
                <ol className="install-steps">
                  <li><b>জিপ ডাউনলোড করুন</b> — Creative-Shelf-v1.1.4.zip।</li>
                  <li><b>জিপ এক্সট্রাক্ট করুন</b> — “Creative Shelf V1.1.4” ফোল্ডারটি খুলুন।</li>
                  <li><b>Adobe অ্যাপ বন্ধ করুন</b> — Premiere Pro আর After Effects সম্পূর্ণ বন্ধ করুন।</li>
                  <li><b>Setup.exe চালান</b> — 02-Creative-Shelf-V1.1.4-Setup.exe। SmartScreen এলে “More info” → “Run anyway” চাপুন।</li>
                  <li><b>Install বা Repair বেছে নিন</b> — নতুন PC-তে Install; আগে থেকে ইনস্টল থাকলে Repair (আপডেটের সঠিক পদ্ধতি)। প্রয়োজনীয় Adobe অ্যাপে টিক দিন, তারপর Continue চাপুন।</li>
                  <li><b>Adobe খুলে প্যানেল দেখুন</b> — Window &gt; Extensions &gt; Creative Shelf।</li>
                </ol>
                <p className="guide-tip">
                  <b>আপডেটে যা থেকে যায়:</b> আপনার ফোল্ডার লিংক, কালেকশন,
                  ফেভারিট, নোট আর সেটিংস — Repair দিয়ে আপডেট করলে কিছুই হারায় না।
                </p>
              </div>
              <div className="panel trouble reveal">
                <h3>সমস্যা হলে</h3>
                <ul>
                  <li><b>প্যানেল দেখা যাচ্ছে না</b> — ইনস্টলের সময় দুটি Adobe অ্যাপই বন্ধ ছিল কি না দেখুন, তারপর Window &gt; Extensions &gt; Creative Shelf খুলুন।</li>
                  <li><b>SmartScreen সতর্কতা</b> — ইনস্টলার সাইন করা নয়, তাই Windows সতর্ক করে; “More info” → “Run anyway” চাপলেই চলবে।</li>
                  <li><b>তবু না হলে</b> — ইনস্টলার আবার চালিয়ে Repair বেছে নিন।</li>
                  <li><b>সরাতে চাইলে</b> — ইনস্টলার আবার চালিয়ে Uninstall বেছে নিন।</li>
                </ul>
                <p className="guide-more" style={{ textAlign: "left", marginTop: 20 }}>
                  <a className="btn btn-ghost" href="/install-guide">
                    বিস্তারিত গাইড পড়ুন →
                  </a>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* DETAIL */}
        <section className="section" id="details">
          <div className="wrap">
            <p className="kicker reveal">Creative Shelf — বিস্তারিত</p>
            <h2 className="reveal">ডাউনলোডের ভেতরে কী আছে?</h2>
            <p className="section-sub reveal">
              একটাই জিপ, যা দরকার সবই আছে। আর কিছু ইনস্টল করতে হবে না।
            </p>
            <div className="detail">
              <div className="panel reveal">
                <div className="featured-head" style={{ marginBottom: 12 }}>
                  <img
                    className="product-logo product-logo-sm"
                    src="/creative-shelf-logo.png"
                    alt="Creative Shelf লোগো"
                    width={64}
                    height={64}
                  />
                  <h3 style={{ margin: 0 }}>সংক্ষেপে</h3>
                </div>
                <p>
                  Creative Shelf হলো Premiere Pro (
                  <code>com.shamim.codex.sfxshelf</code>) আর After Effects (
                  <code>com.shamim.codex.creativeshelf</code>)-এর জন্য একটি CEP
                  এক্সটেনশন প্যানেল। একটাই ইনস্টলারে দুই প্যানেলই ইনস্টল হয়।
                </p>
                <h3>মূল ফিচার</h3>
                <ul>
                  <li>Premiere Pro-তে SFX, V-Roll, Assets আর Notes ট্যাব; After Effects-এ আরও Text FX আর Style ট্যাব।</li>
                  <li>Premiere Pro-তে Lumetri Preview — LUT-এর preview আগেই দেখে নিন, পছন্দ হলে এক ক্লিকেই ফুটেজে কালার অ্যাপ্লাই করুন।</li>
                  <li>After Effects-এ ৮টি গ্রেডিয়েন্ট স্যাম্পল আর Text FX।</li>
                  <li>ফোল্ডার লিংক করুন বা কালেকশন বানান — ফাইল কখনো কপি হয় না, শুধু ঠিকানাটা থাকে।</li>
                  <li>এক জায়গায় লিংক করলেই দুই অ্যাপে — Premiere-তে ফোল্ডার লিংক করলে After Effects-এও সেটা দেখা যায়।</li>
                  <li>Creative Notes দুই অ্যাপে একই — রং আর শব্দ-সংখ্যাসহ।</li>
                  <li>ফেভারিটে হলুদ তারকা, Auto Relink আর Auto cleanup।</li>
                  <li>Repair ইনস্টলে প্যানেল আপডেট হয়, আপনার ডেটা থেকে যায়।</li>
                </ul>
              </div>
              <div className="panel reveal">
                <h3>যা যা লাগবে</h3>
                <ul>
                  <li>Windows 10 / 11</li>
                  <li>Adobe Premiere Pro বা Adobe After Effects</li>
                  <li>ইনস্টল বা আপডেটের আগে দুটি Adobe অ্যাপই বন্ধ করুন</li>
                </ul>
                <h3>আপডেটে যা থেকে যায়</h3>
                <p>
                  Repair দিয়ে আপডেট করলে আপনার যোগ করা ফোল্ডার লিংক,
                  কালেকশন, ফেভারিট, নোট আর সেটিংস থেকে যায়।
                </p>
                <h3>জিপের ভেতরে যা আছে</h3>
                <ul>
                  <li>01-READ-ME-FIRST-BN.txt — বাংলায় ইনস্টল গাইড</li>
                  <li>02-Creative-Shelf-V1.1.4-Setup.exe — ইনস্টলার</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* DOWNLOAD — paid: buy via checkout, no free form */}
        <section className="section" id="download" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="download-box reveal">
              <div>
                <p className="kicker">
                  {discounted ? (
                    <>
                      {effective.campaignTitle} —{" "}
                      <span className="price-old">{effective.originalPriceText}</span>
                      {priceText}
                    </>
                  ) : (
                    `কিনুন — ${priceText}`
                  )}
                </p>
                <h2>Creative Shelf নিন</h2>
                <p>
                  Windows-এর জন্য — Premiere Pro + After Effects। জিপের
                  ভেতরে ইনস্টলার আর বাংলায় ইনস্টল গাইড আছে।
                </p>
                <p className="fineprint">
                  {effective.priceBdt > 0 ? (
                    <>
                      bKash-এ Send Money করে অর্ডার করুন — TrxID যাচাই করে
                      ডাউনলোড লিংক WhatsApp-এ বা ইমেইলে পাঠানো হবে।
                    </>
                  ) : (
                    <>
                      এখন ফ্রি — ইমেইল দিলেই ডাউনলোড শুরু হবে, কোনো পেমেন্ট
                      লাগবে না।
                    </>
                  )}
                </p>
              </div>
              <div>
                <a
                  className="btn btn-pulse"
                  href="/plugins/creative-shelf/checkout"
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
                <p className="fineprint">
                  ফাইল: Creative-Shelf-v1.1.4.zip (4.0 MB) · শুধু Windows ·
                  নতুন আপডেট এলে প্লাগইনের উপরেই “Update available” দেখা যাবে।
                </p>
                <p style={{ margin: "10px 0 0", color: "var(--muted)" }}>
                  কেনার আগে গাইড দুটো দেখে নিন — খুলে প্রিন্ট বা PDF হিসেবে
                  সেভ করে নিতে পারবেন।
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
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="section" id="faq" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <p className="kicker reveal">জিজ্ঞাসা</p>
            <h2 className="reveal">প্রশ্নের উত্তর</h2>
            <div className="faq-list">
              <details className="reveal reveal-d1">
                <summary>Creative Shelf-এর দাম কত?</summary>
                <p>
                  Creative Shelf-এর দাম মাত্র {priceText} — একবারের পেমেন্ট।
                  bKash-এ Send Money করে অর্ডার করুন, TrxID যাচাই করে
                  ডাউনলোড লিংক আর লাইসেন্স কী পাঠানো হবে। সাবস্ক্রিপশন নেই।
                </p>
              </details>
              <details className="reveal reveal-d2">
                <summary>এক লাইসেন্স কি দিয়ে কয়টি ডিভাইসে চালানো যাবে?</summary>
                <p>
                  এক লাইসেন্স কি দিয়ে সর্বোচ্চ ২টি ডিভাইসে Creative Shelf
                  চালানো যাবে। যেমন — বাসার পিসি আর অফিসের পিসি। একই পিসিতে
                  Premiere Pro ও After Effects দুটোতেই চালালেও সেটা ১টি
                  ডিভাইস হিসেবেই ধরা হবে।
                </p>
              </details>
              <details className="reveal reveal-d2">
                <summary>Mac-এ কি চলবে?</summary>
                <p>
                  না। Creative Shelf শুধু Windows-এর জন্য। ইনস্টলারটি
                  Windows .exe, macOS সংস্করণ এখনো নেই।
                </p>
              </details>
              <details className="reveal reveal-d3">
                <summary>আপডেট করলে কি আমার কালেকশন হারিয়ে যাবে?</summary>
                <p>
                  না। ইনস্টলারে Repair বেছে আপডেট করলে আপনার যোগ করা ফোল্ডার
                  লিংক, কালেকশন, ফেভারিট, নোট আর সেটিংস থেকে যায়।
                </p>
              </details>
              <details className="reveal reveal-d4">
                <summary>অ্যাকাউন্ট কি লাগবে?</summary>
                <p>না। প্লাগইনটির নিজের কোনো অ্যাকাউন্ট লাগে না।</p>
              </details>
              <details className="reveal reveal-d5">
                <summary>Adobe-তে প্যানেলটি না দেখালে কী করব?</summary>
                <p>
                  ইনস্টলের সময় দুটি Adobe অ্যাপই পুরোপুরি বন্ধ ছিল কি না
                  দেখুন, তারপর Premiere Pro বা After Effects খুলে Window
                  &gt; Extensions &gt; Creative Shelf দেখুন। তবু না পেলে
                  ইনস্টলার আবার চালিয়ে Repair বেছে নিন।
                </p>
              </details>
              <details className="reveal reveal-d1">
                <summary>Lumetri Preview কীভাবে কাজ করে?</summary>
                <p>
                  LUT-এর preview আগেই দেখে নিন, পছন্দ হলে এক ক্লিকেই ফুটেজে
                  কালার অ্যাপ্লাই করুন। Lumetri ট্যাব খুলুন — LUT কার্ডে
                  হোভার করলেই Before/After প্রিভিউ দেখাবে; পছন্দ হলে Apply
                  চাপুন, এক ক্লিকেই ফুটেজে কালার বসবে।
                </p>
              </details>
              <details className="reveal reveal-d2">
                <summary>এক জায়গায় লিংক করলে কি দুই সফটওয়্যারেই দেখা যাবে?</summary>
                <p>
                  হ্যাঁ। Premiere-তে ফোল্ডার লিংক করলে After Effects-এও সেটা
                  দেখা যায় — SFX, V-Roll/B-Roll, Assets আর Lumetri ফোল্ডার,
                  কালেকশন আর নোটস — সব সিঙ্ক হয়, প্রায় ২ সেকেন্ডে; তখন
                  &quot;Shared libraries updated&quot; মেসেজ দেখায়। দুটো
                  অ্যাপ একসাথে খোলা না থাকলেও চলবে — লিংকটা শেয়ার ফাইলে
                  জমা থাকে, পরে আরেকটা খুললেই চলে আসবে।
                </p>
              </details>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter showGuides />
    </>
  );
}
