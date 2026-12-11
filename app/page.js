"use client";

import { useEffect, useRef, useState } from "react";

import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";
import ProductCard from "./components/ProductCard";
import CountUp from "./components/CountUp";
import Marquee from "./components/Marquee";
import AnnouncementBar from "./components/AnnouncementBar";
import { BUILT_IN_PRODUCT, bestLiveCampaign, campaignIsLive, fetchCampaigns, fetchProducts, getEffectivePrice } from "../lib/products";

export default function Home() {
  /* First paint shows the built-in Creative Shelf (same as before);
     when Firebase is configured the live product list replaces it. */
  const [products, setProducts] = useState([BUILT_IN_PRODUCT]);
  const [campaigns, setCampaigns] = useState([]);
  const [fresh, setFresh] = useState(false);
  /* Signature of the live list — slugs AND prices. A price-only
     change in admin must re-render the cards: the old slug-only
     check ignored it, so the homepage kept the built-in price
     forever. An identical list still skips the update (no flash). */
  const listSignature = (list) =>
    list.map((p) => `${p.slug}:${p.priceBdt}:${p.priceText || ""}`).join("|");
  const sigRef = useRef(listSignature([BUILT_IN_PRODUCT]));

  useEffect(() => {
    let alive = true;
    fetchProducts().then((list) => {
      if (!alive) return;
      /* Only re-render when the live list actually differs from the
         fallback — same list means no flash, and Firestore cards
         animate in with card-in (Reveal.js only observes elements
         present on mount). */
      if (listSignature(list) !== sigRef.current) {
        sigRef.current = listSignature(list);
        setProducts(list);
        setFresh(true);
      }
    });
    /* Live campaigns (festival discounts / free offers) — public read. */
    fetchCampaigns().then((list) => {
      if (alive) setCampaigns(list.filter((c) => campaignIsLive(c)));
    });
    return () => {
      alive = false;
    };
  }, []);

  /* The WINNING live campaign for this product (free beats
     percent) — the same pick the card price uses, so the countdown
     counts down to the offer the price actually shows. A plain
     .find() here could pick a different live campaign than the
     price when two are live at once. */
  function liveCampaignFor(slug) {
    return bestLiveCampaign({ slug }, campaigns);
  }

  /* The price the stats strip and the How-it-works step show — the
     same effective price the product card shows, so one admin price
     change updates them too. */
  const firstProduct = products[0] || BUILT_IN_PRODUCT;
  const firstCampaign = liveCampaignFor(firstProduct.slug);
  const firstEffective = getEffectivePrice(
    firstProduct,
    firstCampaign ? [firstCampaign] : []
  );

  return (
    <>
      <AnnouncementBar campaigns={campaigns} href="/plugins/creative-shelf" productSlug="creative-shelf" />
      <SiteHeader />

      <main>
        {/* STORE HERO — text + the real panel visual, marketplace style */}
        <section className="hero store-hero">
          {/* Animated backdrop: 3 drifting orbs + faint grid (CSS-only). */}
          <div className="hero-fx" aria-hidden="true">
            <i className="fx-orb fx-a" />
            <i className="fx-orb fx-b" />
            <i className="fx-orb fx-c" />
            <span className="fx-grid" />
          </div>
          <div className="wrap store-hero-inner">
            <div className="store-hero-copy">
              <p className="kicker">Plugins, Presets &amp; Tools for Editors</p>
              <h1>
                Edit Faster — Everything <br className="hero-break" />
                <span className="grad">in One Place.</span>
              </h1>
              <p className="lede">
                Creative Tools is a store of plugins built for editors —
                carefully crafted to work right inside Premiere Pro and After
                Effects, so your workflow stays fast and smooth.
              </p>
              <div className="hero-cta">
                <a className="btn btn-pulse" href="#plugins">
                  <span className="btn-arrow">↓</span> Browse Plugins
                </a>
                <a className="btn btn-ghost" href="/plugins/creative-shelf">
                  See Creative Shelf
                </a>
              </div>
              <p className="trust">
                <b>
                  {products.length} plugin{products.length === 1 ? "" : "s"}
                </b>{" "}
                · <b>Windows 10 / 11</b>
              </p>
            </div>
            <figure className="hero-img store-hero-img" aria-label="Premiere Pro-র ভেতরে Creative Shelf প্যানেলের প্রিভিউ">
              <img
                src="/images/hero-panel.jpg"
                alt="Premiere Pro-র ভেতরে Creative Shelf প্যানেল — অডিও আর ভিডিও কার্ডের শেলফ"
                width={1920}
                height={1280}
                fetchpriority="high"
              />
              <figcaption>
                Creative Shelf প্যানেল — Adobe-র ভেতরেই আপনার পুরো লাইব্রেরি
              </figcaption>
            </figure>
          </div>
        </section>

        {/* FEATURE MARQUEE — rayhan-style drifting band under the hero */}
        <Marquee />

        {/* STATS — real numbers only, no invented customers/downloads */}
        <section className="stats">
          <div className="wrap stats-grid">
            <div className="stat">
              <b><CountUp value={products.length} /></b>
              <span>টি প্লাগইন — Premiere Pro + After Effects</span>
            </div>
            <div className="stat">
              <b>{firstEffective.priceText}</b>
              <span>একবারের পেমেন্ট</span>
            </div>
            <div className="stat">
              <b><CountUp value={2} /></b>
              <span>টি Adobe অ্যাপ — Premiere Pro + After Effects</span>
            </div>
            <div className="stat">
              <b><CountUp value={7} /></b>
              <span>টি মূল ফিচার — এক শেলফে সবকিছু</span>
            </div>
          </div>
        </section>

        {/* PLUGINS GRID — live from Firestore, built-in fallback */}
        <section className="section" id="plugins">
          <div className="wrap">
            <p className="kicker reveal">প্লাগইন</p>
            <h2 className="reveal">স্টোরের প্লাগইন</h2>
            <p className="section-sub reveal">
              যেকোনো প্লাগইনে ক্লিক করলেই তার পুরো বিবরণ, ব্যবহারের গাইড,
              ইনস্টলেশন আর ডাউনলোড — সব এক পেজে পাবেন।
            </p>

            <div className="plugins-grid">
              {products.map((product, i) => (
                <ProductCard key={product.slug} product={product} campaign={liveCampaignFor(product.slug)} fresh={fresh} index={i} />
              ))}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS — short strip */}
        <section className="section" id="how" style={{ background: "var(--bg-2)" }}>
          <div className="wrap">
            <p className="kicker reveal">কীভাবে কাজ করে</p>
            <h2 className="reveal">ডাউনলোড থেকে এডিট — মিনিটেই</h2>
            <p className="section-sub reveal">
              প্রতিটি প্লাগইনের জন্যই একই সহজ প্রক্রিয়া — TrxID
              যাচাইয়ের পর ডাউনলোড লিংক আর লাইসেন্স কী WhatsApp-এ বা
              ইমেইলে পাঠানো হবে।
            </p>
            <div className="steps">
              <div className="step reveal reveal-d1">
                <div className="step-num">১</div>
                <h3>চেকআউটে অর্ডার করুন</h3>
                <p>
                  পছন্দের প্লাগইনের পেজ থেকে চেকআউটে গিয়ে bKash-এ {firstEffective.priceText} Send
                  Money করে নাম, মোবাইল, ইমেইল আর TrxID দিন — যাচাই করে
                  ডাউনলোড লিংক পাঠানো হবে।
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
                  Extensions-এ। আপনার প্লাগইন প্রস্তুত।
                </p>
              </div>
            </div>
          </div>
        </section>

      </main>

      <SiteFooter />
    </>
  );
}
