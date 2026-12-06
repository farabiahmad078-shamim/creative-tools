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
            <a href="#features">ফিচার</a>
            <a href="#usage">ব্যবহারের গাইড</a>
            <a href="#install">ইনস্টল</a>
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
        {/* HERO — Creative Shelf only */}
        <section className="hero">
          <div className="wrap hero-grid">
            <div>
              <span className="pill">
                <b>নতুন</b> — Creative Shelf v3.0.15 এখন ফ্রি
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
                  <span>v3.0.15 · Premiere Pro + After Effects</span>
                </div>
              </div>
              <h1>
                আপনার SFX, ভিডিও আর নোট — সব এখন{" "}
                <span className="grad">Premiere Pro আর After Effects-এর ভেতরেই।</span>
              </h1>
              <p className="lede">
                Creative Shelf হলো Premiere Pro আর After Effects-এর ভেতরে
                থাকা একটি প্যানেল। সাউন্ড এফেক্ট, বি-রোল, অ্যাসেট আর নোট —
                সব এক শেলফে। ফোল্ডার লিংক করুন, কালেকশন সাজান, আর টাইমলাইন
                না ছেড়েই কাজ করুন। সম্পূর্ণ ফ্রি — অ্যাকাউন্ট বা সাবস্ক্রিপশন
                লাগে না।
              </p>
              <div className="hero-cta">
                <a className="btn btn-pulse" href="#download">
                  <span className="btn-arrow">↓</span> Creative Shelf ডাউনলোড করুন — ফ্রি
                </a>
                <a className="btn btn-ghost" href="#features">
                  ফিচারগুলো দেখুন
                </a>
              </div>
              <p className="trust">
                <b>Windows</b> · Premiere Pro + After Effects ·{" "}
                <b>চিরদিনের জন্য ফ্রি</b> — Creative Shelf v3.0.15
              </p>
            </div>

            <figure className="hero-img reveal" aria-label="Premiere Pro-র ভেতরে Creative Shelf প্যানেলের প্রিভিউ">
              <img
                src="/images/hero-panel.jpg"
                alt="Premiere Pro-র ভেতরে Creative Shelf প্যানেল — অডিও আর ভিডিও কার্ডের শেলফ"
                width={1920}
                height={1280}
              />
              <figcaption>
                Creative Shelf প্যানেল — Adobe-র ভেতরেই আপনার পুরো লাইব্রেরি
              </figcaption>
            </figure>
          </div>
        </section>

        {/* STATS */}
        <section className="stats">
          <div className="wrap stats-grid">
            <div className="stat">
              <b>২</b>
              <span>টি Adobe অ্যাপ — Premiere Pro + After Effects</span>
            </div>
            <div className="stat">
              <b>৮</b>
              <span>টি গ্রেডিয়েন্ট স্যাম্পল — After Effects-এ</span>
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

        {/* FEATURES — 6 blocks, Creative Shelf only */}
        <section className="section" id="features">
          <div className="wrap">
            <p className="kicker reveal">ফিচার</p>
            <h2 className="reveal">এক শেলফে এডিটের সবকিছু</h2>
            <p className="section-sub reveal">
              Creative Shelf-এ যা যা আছে — আর কীভাবে ব্যবহার করবেন, সহজ করে
              দেখুন।
            </p>

            <div className="features-grid">
              <article className="feature-card reveal">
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
                    আপনার সব সাউন্ড এফেক্ট এক জায়গায়। ফোল্ডার লিংক করুন,
                    কার্ডে ক্লিক করে ব্যবহারের আগেই অডিও শুনে নিন।
                  </p>
                  <p>
                    ভালো লাগলে + Add চাপুন — সাউন্ডটি টাইমলাইনের A3 ট্র্যাকে,
                    ঠিক প্লেহেডের জায়গায় বসে যাবে।
                  </p>
                </div>
              </article>

              <article className="feature-card reveal">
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
                    বি-রোল খুঁজতে আর ফোল্ডারে ফোল্ডারে ঘুরতে হবে না। পুরো
                    ফোল্ডার লিংক করুন, বা Choose Files দিয়ে বেছে বেছে নিজের
                    কালেকশন বানান।
                  </p>
                  <p>
                    Ctrl / Shift দিয়ে একসাথে অনেক ক্লিপ সিলেক্ট করুন, ড্র্যাগ
                    করুন। + Add দিলে ক্লিপ উপরের ফাঁকা জায়গায় বসে — নিচের
                    ফুটেজ ওভাররাইট হয় না।
                  </p>
                </div>
              </article>

              <article className="feature-card reveal">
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
                  <span className="feature-num">০৩</span>
                  <span className="feature-tag">Assets · ফোল্ডার লিংক</span>
                  <h3>Assets — ফাইল কপি নয়, শুধু লিংক</h3>
                  <p>
                    পুরো ফোল্ডার লিংক করুন, বা কালেকশন বানিয়ে নির্দিষ্ট ফাইল
                    বেছে নিন। Windows Explorer থেকে ফাইল টেনে এনে প্যানেলে
                    ফেললেই যোগ হয়ে যায়।
                  </p>
                  <p>
                    আসল ফাইলের শুধু ঠিকানাটা সংরক্ষণ হয় — ফাইল কখনো প্যানেলে
                    কপি হয় না।
                  </p>
                </div>
              </article>

              <article className="feature-card reveal">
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
                  <span className="feature-num">০৪</span>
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

              <article className="feature-card reveal">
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
                  <span className="feature-num">০৫</span>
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

              <article className="feature-card reveal">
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
                  <span className="feature-num">০৬</span>
                  <span className="feature-tag">After Effects · Text FX</span>
                  <h3>Text FX ও Gradient স্যাম্পল</h3>
                  <p>
                    After Effects প্যানেলে Text FX, Text Style আর Text Preset
                    ট্যাব আছে — লেখার স্টাইল সাজাতে আলাদা করে কিছু খুলতে হয়
                    না।
                  </p>
                  <p>
                    সঙ্গে ৮টি তৈরি গ্রেডিয়েন্ট স্যাম্পল — Arctic Focus, Sunset
                    Ember, Midnight Violet-সহ — দেখে এক ক্লিকে ব্যবহার করুন।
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
              <article className="guide-card reveal">
                <span className="feature-num">০১</span>
                <span className="feature-tag">SFX</span>
                <h3>SFX — শুনে তারপর বসান</h3>
                <ol>
                  <li><b>Add SFX Folder</b> দিয়ে সাউন্ডের ফোল্ডার লিংক করুন।</li>
                  <li>কার্ডে ক্লিক করে ব্যবহারের আগেই অডিও শুনে নিন।</li>
                  <li><b>+ Add</b> চাপুন — সাউন্ড A3 ট্র্যাকে, ঠিক প্লেহেডের জায়গায় বসবে।</li>
                </ol>
              </article>
              <article className="guide-card reveal">
                <span className="feature-num">০২</span>
                <span className="feature-tag">V-Roll / B-Roll</span>
                <h3>V-Roll — কালেকশন থেকে ক্লিপ</h3>
                <ol>
                  <li>পুরো ফোল্ডার লিংক করুন, বা Choose Files দিয়ে কালেকশন বানান।</li>
                  <li><b>Ctrl / Shift</b> দিয়ে একসাথে অনেক ক্লিপ সিলেক্ট করুন, বা মার্কি দিয়ে টেনে ধরুন।</li>
                  <li>ড্র্যাগ করুন, বা <b>+ Add</b> দিন — ক্লিপ উপরের ফাঁকা জায়গায় বসবে, নিচের ফুটেজ ওভাররাইট হবে না।</li>
                </ol>
              </article>
              <article className="guide-card reveal">
                <span className="feature-num">০৩</span>
                <span className="feature-tag">Assets</span>
                <h3>Assets — লিংক, কপি নয়</h3>
                <ol>
                  <li>পুরো ফোল্ডার লিংক করুন, বা কালেকশনে নির্দিষ্ট ফাইল বেছে নিন।</li>
                  <li>Windows Explorer থেকে ফাইল টেনে এনে প্যানেলে ফেলুন।</li>
                  <li>আসল ফাইলের শুধু ঠিকানাটা থাকে — ফাইল কখনো কপি হয় না।</li>
                </ol>
              </article>
              <article className="guide-card reveal">
                <span className="feature-num">০৪</span>
                <span className="feature-tag">Favorites · Auto Relink</span>
                <h3>ফেভারিট আর Auto Relink</h3>
                <ol>
                  <li>প্রিয় আইটেমে <b>হলুদ তারকা</b> দিন; ফোল্ডারে তারকা দিলে পুরো ফোল্ডার পিন হয়।</li>
                  <li><b>All / Favorites</b> ফিল্টার আর সার্চ বাক্স দিয়ে খুঁজুন।</li>
                  <li>ফাইল সরিয়ে নিলেও Auto Relink নাম আর সাইজ মিলিয়ে নিজে থেকে খুঁজে নেয়।</li>
                </ol>
              </article>
              <article className="guide-card reveal">
                <span className="feature-num">০৫</span>
                <span className="feature-tag">Creative Notes</span>
                <h3>নোট — দুই অ্যাপে একই</h3>
                <ol>
                  <li>Notes খুলে আপনার পছন্দের যেকোনো ফোল্ডারে নোটের ফাইল রাখুন।</li>
                  <li>আইডিয়া লিখুন — রং বদলান, শব্দ আর অক্ষরের সংখ্যা দেখুন।</li>
                  <li>সব নিজে থেকেই সংরক্ষণ হয়; Premiere Pro আর After Effects — দুই প্যানেলেই একই নোট।</li>
                </ol>
              </article>
              <article className="guide-card reveal">
                <span className="feature-num">০৬</span>
                <span className="feature-tag">After Effects</span>
                <h3>Text FX ও গ্রেডিয়েন্ট</h3>
                <ol>
                  <li>After Effects প্যানেলে Text FX ট্যাবে লেখার স্টাইল সাজান।</li>
                  <li>৮টি গ্রেডিয়েন্ট স্যাম্পল দেখে পছন্দেরটি এক ক্লিকে ব্যবহার করুন।</li>
                  <li>Arctic Focus, Sunset Ember, Midnight Violet-সহ সব স্যাম্পল তৈরি আছে।</li>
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
                  <li><b>জিপ ডাউনলোড করুন</b> — Creative-Shelf-v3.0.15.zip।</li>
                  <li><b>জিপ এক্সট্রাক্ট করুন</b> — “Creative Shelf v3.0.15” ফোল্ডারটি খুলুন।</li>
                  <li><b>Adobe অ্যাপ বন্ধ করুন</b> — Premiere Pro আর After Effects সম্পূর্ণ বন্ধ করুন।</li>
                  <li><b>Setup.exe চালান</b> — 02-Creative-Shelf-v3.0.15-Setup.exe। SmartScreen এলে “More info” → “Run anyway” চাপুন।</li>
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
                  Creative Shelf v3.0.15 হলো Premiere Pro (
                  <code>com.shamim.codex.sfxshelf</code>) আর After Effects (
                  <code>com.shamim.codex.creativeshelf</code>)-এর জন্য একটি CEP
                  এক্সটেনশন প্যানেল। একটাই ইনস্টলারে দুই প্যানেলই ইনস্টল হয়।
                </p>
                <h3>মূল ফিচার</h3>
                <ul>
                  <li>Premiere Pro-তে SFX, V-Roll, Assets আর Notes ট্যাব; After Effects-এ আরও Text FX আর Style ট্যাব।</li>
                  <li>ফোল্ডার লিংক করুন বা কালেকশন বানান — ফাইল কখনো কপি হয় না, শুধু ঠিকানাটা থাকে।</li>
                  <li>ফেভারিটে হলুদ তারকা, Auto Relink আর Auto cleanup।</li>
                  <li>Creative Notes দুই অ্যাপে একই — রং আর শব্দ-সংখ্যাসহ।</li>
                  <li>After Effects-এ ৮টি গ্রেডিয়েন্ট স্যাম্পল আর Text FX।</li>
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
                    <button className="btn btn-pulse" type="submit">
                      <span className="btn-arrow">↓</span> ডাউনলোড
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
                  সাবস্ক্রিপশন নেই।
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
              <b style={{ color: "var(--text)" }}>Creative Tools</b> — Developed
              by Shamim Ahmad. Plugins, presets &amp; tools for editors.
            </span>
          </div>
          <a
            className="fb-link"
            href="https://www.facebook.com/profile.php?id=100055946050027"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Shamim Ahmad on Facebook"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M13.5 21.9v-7.8h2.6l.4-3h-3V9.1c0-.9.3-1.6 1.6-1.6h1.5V4.8c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 4v2.4H7.9v3h2.6v7.8h3z" />
            </svg>
          </a>
          <div>
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <a href="/install-guide">Install Guide</a>
            <a href="/user-guide">User Guide</a>
            <a href="#faq">FAQ</a>
            <a href="#download">Download</a>
          </div>
        </div>
      </footer>
    </>
  );
}
