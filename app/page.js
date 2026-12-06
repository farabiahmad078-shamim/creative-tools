import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";

export default function Home() {
  return (
    <>
      <SiteHeader />

      <main>
        {/* STORE HERO — short, the store first */}
        <section className="hero store-hero">
          {/* Animated backdrop: 3 drifting orbs + faint grid (CSS-only). */}
          <div className="hero-fx" aria-hidden="true">
            <i className="fx-orb fx-a" />
            <i className="fx-orb fx-b" />
            <i className="fx-orb fx-c" />
            <span className="fx-grid" />
          </div>
          <div className="wrap store-hero-inner">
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
              <b>1 plugin</b> · <b>Windows 10 / 11</b>
            </p>
          </div>
        </section>

        {/* PLUGINS GRID — one real card now, built to hold more later */}
        <section className="section" id="plugins">
          <div className="wrap">
            <p className="kicker reveal">প্লাগইন</p>
            <h2 className="reveal">স্টোরের প্লাগইন</h2>
            <p className="section-sub reveal">
              যেকোনো প্লাগইনে ক্লিক করলেই তার পুরো বিবরণ, ব্যবহারের গাইড,
              ইনস্টলেশন আর ডাউনলোড — সব এক পেজে পাবেন।
            </p>

            <div className="plugins-grid">
              <article className="product-card reveal">
                <a
                  className="product-card-img"
                  href="/plugins/creative-shelf"
                  aria-label="Creative Shelf — বিস্তারিত দেখুন"
                >
                  <img
                    src="/images/hero-panel.jpg"
                    alt="Premiere Pro-র ভেতরে Creative Shelf প্যানেল — অডিও আর ভিডিও কার্ডের শেলফ"
                    width={1920}
                    height={1280}
                    loading="lazy"
                  />
                  <span className="product-badge-free">ফ্রি</span>
                </a>
                <div className="product-card-body">
                  <div className="product-card-head">
                    <img
                      className="product-logo"
                      src="/creative-shelf-logo.png"
                      alt="Creative Shelf লোগো"
                      width={56}
                      height={56}
                    />
                    <div>
                      <h3>
                        <a href="/plugins/creative-shelf">Creative Shelf</a>
                      </h3>
                      <span className="product-version">
                        v3.0.15 · Premiere Pro + After Effects
                      </span>
                    </div>
                  </div>
                  <p>
                    SFX, বি-রোল, অ্যাসেট আর নোট — সব এক শেলফে, Adobe-র
                    ভেতরেই। ফোল্ডার লিংক করুন, কালেকশন সাজান, আর টাইমলাইন
                    না ছেড়েই কাজ করুন।
                  </p>
                  <div className="product-chips">
                    <span>SFX লাইব্রেরি</span>
                    <span>V-Roll কালেকশন</span>
                    <span>Creative Notes</span>
                    <span>Text FX ও গ্রেডিয়েন্ট</span>
                  </div>
                  <p className="product-meta">
                    Windows 10 / 11 · অ্যাকাউন্ট বা সাবস্ক্রিপশন লাগে না
                  </p>
                  <div className="product-card-actions">
                    <a
                      className="btn btn-pulse"
                      href="/plugins/creative-shelf#download"
                    >
                      <span className="btn-arrow">↓</span> ফ্রি ডাউনলোড
                    </a>
                    <a
                      className="btn btn-ghost"
                      href="/plugins/creative-shelf"
                    >
                      বিস্তারিত দেখুন →
                    </a>
                  </div>
                </div>
              </article>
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
                <summary>Creative Shelf কি সত্যিই ফ্রি?</summary>
                <p>
                  হ্যাঁ। Creative Shelf v3.0.15 সম্পূর্ণ ফ্রি — লাইসেন্স কী বা
                  সাবস্ক্রিপশন নেই।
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
                <summary>নতুন ভার্সনে আপডেট করব কীভাবে?</summary>
                <p>
                  Creative Shelf পেজ থেকে নতুন জিপ ডাউনলোড করুন, Premiere Pro
                  আর After Effects বন্ধ করুন, নতুন Setup.exe চালিয়ে Repair
                  বেছে নিন। প্লাগইনের ভেতরে এখনো অটোমেটিক আপডেট নেই।
                </p>
              </details>
              <details className="reveal reveal-d5">
                <summary>অ্যাকাউন্ট কি লাগবে?</summary>
                <p>
                  না। নতুন ভার্সনের খবর পেতে চাইলে শুধু ইমেইল দিলেই হবে।
                  প্লাগইনটির নিজের কোনো অ্যাকাউন্ট লাগে না।
                </p>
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
