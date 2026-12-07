"use client";

import { useEffect, useRef, useState } from "react";

import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";
import ProductCard from "./components/ProductCard";
import AnnouncementBar from "./components/AnnouncementBar";
import { BUILT_IN_PRODUCT, bnDigits, campaignIsLive, fetchCampaigns, fetchProducts } from "../lib/products";

/* The 6 real Creative Shelf features, as marketplace category cards —
   each links to the full feature list on the detail page. */
const FEATURE_CATEGORIES = [
  { num: "০১", tag: "SFX", name: "SFX লাইব্রেরি", text: "শুনে তারপর A3 ট্র্যাকে বসান — ব্যবহারের আগেই অডিও শুনে নিন।" },
  { num: "০২", tag: "V-Roll", name: "V-Roll কালেকশন", text: "ড্র্যাগ করুন, ক্লিপ উপরে বসে — নিচের ফুটেজ ওভাররাইট হয় না।" },
  { num: "০৩", tag: "Assets", name: "Assets", text: "ফাইল কপি নয়, শুধু লিংক — আসল ফাইলের ঠিকানাটাই থাকে।" },
  { num: "০৪", tag: "Notes", name: "Creative Notes", text: "Premiere Pro আর After Effects — দুই অ্যাপে একই নোট।" },
  { num: "০৫", tag: "★ Favorites", name: "Favorites + Auto Relink", text: "তারকা দিন, সরানো ফাইল নিজে থেকে খুঁজে নেয়।" },
  { num: "০৬", tag: "Text FX", name: "Text FX ও গ্রেডিয়েন্ট", text: "After Effects-এ ৮টি তৈরি গ্রেডিয়েন্ট স্যাম্পল।" },
];

export default function Home() {
  /* First paint shows the built-in Creative Shelf (same as before);
     when Firebase is configured the live product list replaces it. */
  const [products, setProducts] = useState([BUILT_IN_PRODUCT]);
  const [campaigns, setCampaigns] = useState([]);
  const [fresh, setFresh] = useState(false);
  const slugsRef = useRef([BUILT_IN_PRODUCT.slug]);

  useEffect(() => {
    let alive = true;
    fetchProducts().then((list) => {
      if (!alive) return;
      /* Only re-render when the live list actually differs from the
         fallback — same single Creative Shelf means no flash, and
         Firestore cards animate in with card-in (Reveal.js only
         observes elements present on mount). */
      const newSlugs = list.map((p) => p.slug);
      if (newSlugs.join("|") !== slugsRef.current.join("|")) {
        slugsRef.current = newSlugs;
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

  function liveCampaignFor(slug) {
    return campaigns.find((c) => c.productSlug === slug) || null;
  }

  return (
    <>
      <AnnouncementBar campaigns={campaigns} href="/plugins/creative-shelf" />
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

        {/* STATS — real numbers only, no invented customers/downloads */}
        <section className="stats">
          <div className="wrap stats-grid">
            <div className="stat">
              <b>{bnDigits(products.length)}</b>
              <span>টি প্লাগইন — Premiere Pro + After Effects</span>
            </div>
            <div className="stat">
              <b>৳৪৯</b>
              <span>একবারের পেমেন্ট · Creative Shelf v3.0.15</span>
            </div>
            <div className="stat">
              <b>২</b>
              <span>টি Adobe অ্যাপ — Premiere Pro + After Effects</span>
            </div>
            <div className="stat">
              <b>৬</b>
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

        {/* FEATURE CATEGORIES — the 6 real Creative Shelf features */}
        <section className="section" id="features">
          <div className="wrap">
            <p className="kicker reveal">ফিচার ক্যাটাগরি</p>
            <h2 className="reveal">এক শেলফে এডিটের সবকিছু</h2>
            <p className="section-sub reveal">
              Creative Shelf-এর ৬টি মূল ফিচার — যেকোনো কার্ডে ক্লিক করলেই
              বিস্তারিত আর ব্যবহারের ধাপ দেখতে পাবেন।
            </p>
            <div className="cat-grid">
              {FEATURE_CATEGORIES.map((cat, i) => (
                <a
                  key={cat.name}
                  className={`cat-card reveal reveal-d${(i % 3) + 1}`}
                  href="/plugins/creative-shelf#features"
                >
                  <span className="feature-num">{cat.num}</span>
                  <span className="feature-tag">{cat.tag}</span>
                  <h3>{cat.name}</h3>
                  <p>{cat.text}</p>
                  <span className="cat-more">বিস্তারিত দেখুন →</span>
                </a>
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
              প্রতিটি প্লাগইনের জন্যই একই সহজ প্রক্রিয়া — অ্যাকাউন্ট,
              লাইসেন্স কী বা পেমেন্ট কিছুই লাগে না।
            </p>
            <div className="steps">
              <div className="step reveal reveal-d1">
                <div className="step-num">১</div>
                <h3>প্লাগইন বেছে নিন</h3>
                <p>
                  পছন্দের প্লাগইনের পেজে গিয়ে ইমেইল দিন — ডাউনলোড এখনই
                  শুরু হবে।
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

        {/* FAQ */}
        <section className="section" id="faq" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <p className="kicker reveal">জিজ্ঞাসা</p>
            <h2 className="reveal">প্রশ্নের উত্তর</h2>
            <div className="faq-list">
              <details className="reveal reveal-d1">
                <summary>Creative Shelf-এর দাম কত?</summary>
                <p>
                  Creative Shelf v3.0.15-এর দাম মাত্র ৳৪৯ — একবারের পেমেন্ট।
                  bKash-এ Send Money করে অর্ডার করুন, TrxID যাচাই করে
                  ডাউনলোড লিংক পাঠানো হবে। লাইসেন্স কী বা সাবস্ক্রিপশন নেই।
                </p>
              </details>
              <details className="reveal reveal-d2">
                <summary>Mac-এ কি চলবে?</summary>
                <p>
                  না। Creative Shelf v3.0.15 শুধু Windows-এর জন্য। ইনস্টলারটি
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
                <summary>পরবর্তীতে কি আপডেট আসবে?</summary>
                <p>
                  না। Creative Shelf v3.0.15-ই চূড়ান্ত ভার্সন — এর কোনো
                  নতুন ভার্সন আসবে না। নতুন PC-তে ইনস্টল করতে চাইলে একই জিপ
                  দিয়ে ইনস্টল করুন; Repair দিয়ে ইনস্টল করলে আপনার ফোল্ডার
                  লিংক, কালেকশন, ফেভারিট, নোট আর সেটিংস থেকে যায়।
                </p>
              </details>
              <details className="reveal reveal-d5">
                <summary>অ্যাকাউন্ট কি লাগবে?</summary>
                <p>না। প্লাগইনটির নিজের কোনো অ্যাকাউন্ট লাগে না।</p>
              </details>
              <details className="reveal reveal-d6">
                <summary>Adobe-তে প্যানেলটি না দেখালে কী করব?</summary>
                <p>
                  ইনস্টলের সময় দুটি Adobe অ্যাপই পুরোপুরি বন্ধ ছিল কি না
                  দেখুন, তারপর Premiere Pro বা After Effects খুলে Window
                  &gt; Extensions &gt; Creative Shelf দেখুন। তবু না পেলে
                  ইনস্টলার আবার চালিয়ে Repair বেছে নিন।
                </p>
              </details>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
