"use client";

import { useEffect, useState } from "react";

const DOWNLOAD_URL = "https://github.com/farabiahmad078-shamim/creative-tools/releases/download/v3.0.15/Creative-Shelf-v3.0.15.zip";
const SHA256 =
  "372BC1AA1B2CC621DC4EA6B15A0D3A906077D16CB2810C5BC9C349D2C12BB635";

export default function Home() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("ct-email");
      if (saved) setEmail(saved);
    } catch {
      // localStorage may be unavailable; the download still works.
    }
    const els = document.querySelectorAll(".reveal");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) e.target.classList.add("visible");
        });
      },
      { threshold: 0.12 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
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
    setDone(true);
    const a = document.createElement("a");
    a.href = DOWNLOAD_URL;
    a.download = "Creative-Shelf-v3.0.15.zip";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  return (
    <>
      <header className="nav">
        <div className="wrap nav-inner">
          <a className="brand" href="#top">
            <img
              className="brand-logo"
              src="/creative-tools-logo.png"
              alt="Creative Tools logo"
              width={36}
              height={36}
            />
            Creative Tools <small>এডিটরদের জন্য</small>
          </a>
          <nav className="nav-links">
            <a href="#products">পণ্যসমূহ</a>
            <a href="#how">কীভাবে কাজ করে</a>
            <a href="#details">Creative Shelf</a>
            <a href="#faq">জিজ্ঞাসা</a>
          </nav>
          <a className="btn btn-nav" href="#download" style={{ marginLeft: "auto" }}>
            ডাউনলোড — ফ্রি
          </a>
        </div>
      </header>

      <main id="top">
        {/* HERO */}
        <section className="hero">
          <div className="wrap hero-grid">
            <div>
              <span className="pill">
                <b>নতুন</b> — Creative Shelf v3.0.15 এখন ফ্রি
              </span>
              <h1>
                এডিটের যা যা দরকার, সব এখন{" "}
                <span className="grad">Premiere Pro আর After Effects-এর ভেতরেই।</span>
              </h1>
              <p className="lede">
                Creative Tools ভিডিও এডিটরদের জন্য প্লাগইন, প্রিসেট আর টুল
                বানায়। শুরু করুন Creative Shelf দিয়ে — আপনার ফোল্ডার,
                কালেকশন, ফেভারিট, নোট আর গ্রেডিয়েন্ট, সব এক শেলফে Adobe-র
                ভেতরে। কোনো সাবস্ক্রিপশন নেই। চেষ্টা করতে অ্যাকাউন্টও লাগে না।
              </p>
              <div className="hero-cta">
                <a className="btn" href="#download">
                  Creative Shelf ডাউনলোড করুন — ফ্রি
                </a>
                <a className="btn btn-ghost" href="#how">
                  কীভাবে কাজ করে দেখুন
                </a>
              </div>
              <p className="trust">
                <b>Windows</b> · Premiere Pro + After Effects ·{" "}
                <b>চিরদিনের জন্য ফ্রি</b> — Creative Shelf v3.0.15
              </p>
            </div>

            <div className="mockup reveal" aria-label="Creative Shelf প্যানেলের প্রিভিউ">
              <div className="mockup-bar">
                <span className="dot" />
                <span className="dot" />
                <span className="dot" />
                <span>Creative Shelf — Premiere Pro</span>
              </div>
              <div className="mockup-body">
                <div className="mockup-side">
                  <h4>লাইব্রেরি</h4>
                  <p className="active">কালেকশন</p>
                  <p>ফেভারিট</p>
                  <p>ফোল্ডার</p>
                  <p>নোট</p>
                  <h4 style={{ marginTop: 16 }}>প্রিসেট</h4>
                  <p>গ্রেডিয়েন্ট</p>
                  <p>LumetriPreview</p>
                </div>
                <div className="mockup-main">
                  <div className="mockup-search">আপনার শেলফে খুঁজুন…</div>
                  <div className="grad-grid">
                    <div className="grad-card">
                      <div className="grad-swatch g1" />
                      <p>Arctic Focus</p>
                    </div>
                    <div className="grad-card">
                      <div className="grad-swatch g2" />
                      <p>Sunset Ember</p>
                    </div>
                    <div className="grad-card">
                      <div className="grad-swatch g3" />
                      <p>Midnight Violet</p>
                    </div>
                    <div className="grad-card">
                      <div className="grad-swatch g4" />
                      <p>Ocean Pulse</p>
                    </div>
                  </div>
                  <div className="mockup-note">
                    <span className="chip">LumetriPreview</span> ক্লিপে প্রয়োগ
                    করার আগেই লুকটা দেখে নিন — Premiere Pro-তে।
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* STATS */}
        <section className="stats">
          <div className="wrap stats-grid">
            <div className="stat">
              <b>১</b>
              <span>টি পণ্য এখন লাইভ</span>
            </div>
            <div className="stat">
              <b>২</b>
              <span>টি Adobe অ্যাপ — Premiere Pro + After Effects</span>
            </div>
            <div className="stat">
              <b>১০০% ফ্রি</b>
              <span>Creative Shelf v3.0.15</span>
            </div>
            <div className="stat">
              <b>Windows</b>
              <span>Windows 10 / 11</span>
            </div>
          </div>
        </section>

        {/* PRODUCTS */}
        <section className="section" id="products">
          <div className="wrap">
            <p className="kicker reveal">আমাদের পণ্য</p>
            <h2 className="reveal">আমরা যা যা বানাই</h2>
            <p className="section-sub reveal">
              প্রতিটি পণ্যের নিজের পেজ আছে — ফিচার আর সেটআপের ধাপসহ। আজ একটি
              পণ্য লাইভ — আরও বানানো হচ্ছে।
            </p>

            <div className="cards">
              <article className="card featured reveal">
                <div className="featured-head">
                  <img
                    className="product-logo"
                    src="/creative-shelf-logo.png"
                    alt="Creative Shelf লোগো"
                    width={96}
                    height={96}
                  />
                  <div>
                    <div className="card-top">
                      <span className="badge badge-free">ফ্রি</span>
                      <span className="badge badge-app">Premiere Pro</span>
                      <span className="badge badge-app">After Effects</span>
                      <span className="badge badge-app">Windows</span>
                    </div>
                    <h3>Creative Shelf v3.0.15</h3>
                  </div>
                </div>
                <p>
                  Premiere Pro আর After Effects-এর ভেতরে থাকা একটি CEP
                  প্যানেল। ফোল্ডার লিংক করুন, কালেকশন সাজান, ফেভারিটে তারকা
                  দিন, অ্যাসেটে নোট রাখুন, আর টাইমলাইন না ছেড়েই গ্রেডিয়েন্ট
                  ও Lumetri লুক প্রিভিউ করুন।
                </p>
                <ul className="feat-list">
                  <li>লিংক করা ফোল্ডার</li>
                  <li>কালেকশন</li>
                  <li>ফেভারিট</li>
                  <li>নোট</li>
                  <li>গ্রেডিয়েন্ট স্যাম্পল</li>
                  <li>Premiere Pro-তে LumetriPreview</li>
                  <li>আপডেটেও সেটিংস থাকে</li>
                  <li>দুই অ্যাপের জন্য একটাই ইনস্টলার</li>
                </ul>
                <div className="card-foot">
                  <span className="price">
                    ফ্রি <small>· v3.0.15</small>
                  </span>
                  <a className="btn" href="#download">
                    ডাউনলোড — ফ্রি
                  </a>
                  <a className="btn btn-ghost" href="#details">
                    বিস্তারিত দেখুন
                  </a>
                </div>
                <p className="hash" style={{ marginTop: 16 }}>
                  Installer SHA256: {SHA256}
                </p>
              </article>

              <article className="card reveal">
                <div className="icon-tile tile-violet" aria-hidden="true">ক</div>
                <div className="card-top">
                  <span className="badge badge-soon">শীঘ্রই আসছে</span>
                  <span className="badge badge-app">Premiere Pro</span>
                </div>
                <h3>Bangla Caption Tool</h3>
                <p>
                  বাংলা ক্যাপশন — যুক্তাক্ষর ঠিক থাকে, পরিষ্কার স্টাইল, আর
                  টাইমলাইনে এক ক্লিকে বসানো যায়।
                </p>
              </article>

              <article className="card reveal">
                <div className="icon-tile tile-blue" aria-hidden="true">নি</div>
                <div className="card-top">
                  <span className="badge badge-soon">শীঘ্রই আসছে</span>
                  <span className="badge badge-app">Premiere Pro</span>
                </div>
                <h3>Silence Cutter</h3>
                <p>
                  টকিং-হেড ভিডিওর ফাঁকা অংশ খুঁজে একবারে কেটে দেয় — রাফ কাট
                  এখন ঘণ্টার বদলে মিনিটের কাজ।
                </p>
              </article>

              <article className="card reveal">
                <div className="icon-tile tile-cyan" aria-hidden="true">রি</div>
                <div className="card-top">
                  <span className="badge badge-soon">শীঘ্রই আসছে</span>
                  <span className="badge badge-app">Premiere Pro</span>
                </div>
                <h3>Reels Safe Zone</h3>
                <p>
                  ৯:১৬ ভিডিওতে ক্যাপশন, বাটন আর প্রোফাইল কোথায় ঢেকে যাবে —
                  এক্সপোর্টের আগেই ঠিক দেখে নিন।
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="section" id="how" style={{ background: "var(--bg-2)" }}>
          <div className="wrap">
            <p className="kicker reveal">কীভাবে কাজ করে</p>
            <h2 className="reveal">ডাউনলোড থেকে এডিট — মিনিটেই</h2>
            <p className="section-sub reveal">
              Creative Shelf-এর জন্য অ্যাকাউন্ট, লাইসেন্স কী বা পেমেন্ট —
              কিছুই লাগে না।
            </p>
            <div className="steps">
              <div className="step reveal">
                <div className="step-num">১</div>
                <h3>ইমেইল দিন, ডাউনলোড করুন</h3>
                <p>
                  নিচে ইমেইল দিলেই Creative Shelf-এর জিপ এখনই ডাউনলোড হবে।
                  নতুন ভার্সনের খবর জানাতেই শুধু ইমেইলটি ব্যবহার করা হবে।
                </p>
              </div>
              <div className="step reveal">
                <div className="step-num">২</div>
                <h3>Adobe অ্যাপ বন্ধ করে ইনস্টলার চালান</h3>
                <p>
                  Premiere Pro আর After Effects পুরোপুরি বন্ধ করুন, তারপর
                  জিপের ভেতরের Setup.exe চালিয়ে Install বেছে নিন।
                </p>
              </div>
              <div className="step reveal">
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
                  Creative Shelf v3.0.15 হলো Premiere Pro (
                  <code>com.shamim.codex.sfxshelf</code>) আর After Effects (
                  <code>com.shamim.codex.creativeshelf</code>)-এর জন্য একটি CEP
                  এক্সটেনশন প্যানেল। একটাই ইনস্টলারে দুই প্যানেলই ইনস্টল হয়।
                </p>
                <h3>মূল ফিচার</h3>
                <ul>
                  <li>পিসির যেকোনো জায়গা থেকে ফোল্ডার লিংক করুন, Adobe-র ভেতরেই ব্রাউজ করুন।</li>
                  <li>কালেকশন সাজান আর ফেভারিটে তারকা দিন — সেরা অ্যাসেট এক ক্লিকেই।</li>
                  <li>ফোল্ডার আর অ্যাসেটে নোট রাখুন।</li>
                  <li>After Effects-এর জন্য গ্রেডিয়েন্ট স্যাম্পল দেওয়া আছে।</li>
                  <li>Premiere Pro-তে LumetriPreview — প্রয়োগ করার আগেই লুকটা দেখে নিন।</li>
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
                  <li>02-Creative-Shelf-v3.0.15-Setup.exe — ইনস্টলার</li>
                  <li>03-SHA256.txt — ইনস্টলারের চেকসাম</li>
                </ul>
                <p className="hash">Installer SHA256: {SHA256}</p>
              </div>
            </div>
          </div>
        </section>

        {/* DOWNLOAD */}
        <section className="section" id="download" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="download-box reveal">
              <div>
                <p className="kicker">ফ্রি ডাউনলোড</p>
                <h2>Creative Shelf v3.0.15 নিন</h2>
                <p>
                  Windows-এর জন্য ফ্রি — Premiere Pro + After Effects। জিপের
                  ভেতরে ইনস্টলার, বাংলায় ইনস্টল গাইড আর চেকসাম ফাইল আছে।
                </p>
                <p className="fineprint">
                  ডাউনলোড এখনই শুরু হবে। নতুন ভার্সনের খবর পেতে ইমেইল দিন।
                  আপনার ইমেইল আপাতত শুধু এই ব্রাউজারেই সংরক্ষণ করা হয় — এই
                  পেজ থেকে কোনো ইমেইল পাঠানো হয় না।
                </p>
              </div>
              <div>
                <form onSubmit={handleDownload} noValidate>
                  <label
                    htmlFor="ct-email"
                    style={{ fontWeight: 700, fontSize: 14 }}
                  >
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
                    <button className="btn" type="submit">
                      ডাউনলোড
                    </button>
                  </div>
                  {error && <p className="form-error">{error}</p>}
                  {done && (
                    <div className="form-ok">
                      আপনার ডাউনলোড শুরু হয়েছে। শুরু না হলে{" "}
                      <a href={DOWNLOAD_URL} download>
                        জিপটি আবার ডাউনলোড করতে এখানে ক্লিক করুন
                      </a>
                      । আপনার ইমেইল শুধু এই ডিভাইসেই সংরক্ষণ করা হয়েছে —
                      এখনো কোনো ইমেইল পাঠানো হয়নি।
                    </div>
                  )}
                </form>
                <p className="fineprint">
                  ফাইল: Creative-Shelf-v3.0.15.zip (362 KB) · শুধু Windows ·
                  প্লাগইনের ভেতরে এখনো অটো-আপডেট নেই — নতুন ভার্সনের জন্য এই
                  পেজটি দেখুন।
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
            <div className="faq-list reveal">
              <details>
                <summary>Creative Shelf কি সত্যিই ফ্রি?</summary>
                <p>
                  হ্যাঁ। Creative Shelf v3.0.15 সম্পূর্ণ ফ্রি — লাইসেন্স কী বা
                  সাবস্ক্রিপশন নেই। এই স্টোরের ভবিষ্যতের প্লাগইন পেইড হতে
                  পারে — সেগুলোর দাম স্পষ্ট করে লেখা থাকবে।
                </p>
              </details>
              <details>
                <summary>Mac-এ কি চলবে?</summary>
                <p>
                  না। Creative Shelf v3.0.15 শুধু Windows-এর জন্য। ইনস্টলারটি
                  Windows .exe, macOS সংস্করণ এখনো নেই।
                </p>
              </details>
              <details>
                <summary>আপডেট করলে কি আমার কালেকশন হারিয়ে যাবে?</summary>
                <p>
                  না। ইনস্টলারে Repair বেছে আপডেট করলে আপনার যোগ করা ফোল্ডার
                  লিংক, কালেকশন, ফেভারিট, নোট আর সেটিংস থেকে যায়।
                </p>
              </details>
              <details>
                <summary>নতুন ভার্সনে আপডেট করব কীভাবে?</summary>
                <p>
                  এই পেজ থেকে নতুন জিপ ডাউনলোড করুন, Premiere Pro আর After
                  Effects বন্ধ করুন, নতুন Setup.exe চালিয়ে Repair বেছে নিন।
                  প্লাগইনের ভেতরে এখনো অটোমেটিক আপডেট নেই।
                </p>
              </details>
              <details>
                <summary>অ্যাকাউন্ট কি লাগবে?</summary>
                <p>
                  না। নতুন ভার্সনের খবর পেতে চাইলে শুধু ইমেইল দিলেই হবে।
                  প্লাগইনটির নিজের কোনো অ্যাকাউন্ট লাগে না।
                </p>
              </details>
              <details>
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

      <footer className="footer">
        <div className="wrap footer-inner">
          <div className="footer-brand">
            <img
              className="brand-logo"
              src="/creative-tools-logo.png"
              alt="Creative Tools লোগো"
              width={28}
              height={28}
            />
            <span>
              <b style={{ color: "var(--text)" }}>Creative Tools</b> — Made by
              Shamim Ahmad. Plugins, presets &amp; tools for editors.
            </span>
          </div>
          <div>
            <a href="#products">Products</a>
            <a href="#how">How it works</a>
            <a href="#faq">FAQ</a>
            <a href="#download">Download</a>
          </div>
        </div>
      </footer>
    </>
  );
}
