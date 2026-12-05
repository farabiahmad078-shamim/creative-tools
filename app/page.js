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
      setError("Please enter a valid email address.");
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
            <span className="brand-mark">CT</span>
            Creative Tools <small>for Editors</small>
          </a>
          <nav className="nav-links">
            <a href="#products">Products</a>
            <a href="#how">How it works</a>
            <a href="#details">Creative Shelf</a>
            <a href="#faq">FAQ</a>
          </nav>
          <a className="btn btn-nav" href="#download" style={{ marginLeft: "auto" }}>
            Download — Free
          </a>
        </div>
      </header>

      <main id="top">
        {/* HERO */}
        <section className="hero">
          <div className="wrap hero-grid">
            <div>
              <span className="pill">
                <b>New</b> — Creative Shelf v3.0.15 is free
              </span>
              <h1>
                Everything you need for the edit,{" "}
                <span className="grad">right inside Premiere Pro and After Effects.</span>
              </h1>
              <p className="lede">
                Creative Tools builds plugins, presets and tools for video
                editors. Start with Creative Shelf — your folders,
                collections, favourites, notes and gradients, docked in one
                shelf inside Adobe. No subscription. No account needed to try it.
              </p>
              <div className="hero-cta">
                <a className="btn" href="#download">
                  Download Creative Shelf — Free
                </a>
                <a className="btn btn-ghost" href="#how">
                  See how it works
                </a>
              </div>
              <p className="trust">
                <b>Windows</b> · Premiere Pro + After Effects ·{" "}
                <b>Free forever</b> for Creative Shelf v3.0.15
              </p>
            </div>

            <div className="mockup reveal" aria-label="Creative Shelf panel preview">
              <div className="mockup-bar">
                <span className="dot" />
                <span className="dot" />
                <span className="dot" />
                <span>Creative Shelf — Premiere Pro</span>
              </div>
              <div className="mockup-body">
                <div className="mockup-side">
                  <h4>Library</h4>
                  <p className="active">Collections</p>
                  <p>Favourites</p>
                  <p>Folders</p>
                  <p>Notes</p>
                  <h4 style={{ marginTop: 16 }}>Presets</h4>
                  <p>Gradients</p>
                  <p>LumetriPreview</p>
                </div>
                <div className="mockup-main">
                  <div className="mockup-search">Search your shelf…</div>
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
                    <span className="chip">LumetriPreview</span> Preview a
                    look on your clip before you apply it — in Premiere Pro.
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
              <b>1</b>
              <span>Product live today</span>
            </div>
            <div className="stat">
              <b>2</b>
              <span>Adobe apps — Premiere Pro + After Effects</span>
            </div>
            <div className="stat">
              <b>100% free</b>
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
            <p className="kicker reveal">Products</p>
            <h2 className="reveal">Everything we make</h2>
            <p className="section-sub reveal">
              Every product gets its own page with features and setup steps.
              One product is live today — more are being built.
            </p>

            <div className="cards">
              <article className="card featured reveal">
                <div className="card-top">
                  <span className="badge badge-free">Free</span>
                  <span className="badge badge-app">Premiere Pro</span>
                  <span className="badge badge-app">After Effects</span>
                  <span className="badge badge-app">Windows</span>
                </div>
                <h3>Creative Shelf v3.0.15</h3>
                <p>
                  A CEP panel that lives inside Premiere Pro and After
                  Effects. Link your folders, build collections, star your
                  favourites, keep notes on your assets, and preview
                  gradients and Lumetri looks without leaving the timeline.
                </p>
                <ul className="feat-list">
                  <li>Linked folders</li>
                  <li>Collections</li>
                  <li>Favourites</li>
                  <li>Notes</li>
                  <li>Gradient samples</li>
                  <li>LumetriPreview in Premiere Pro</li>
                  <li>Settings kept on update</li>
                  <li>One installer for both apps</li>
                </ul>
                <div className="card-foot">
                  <span className="price">
                    Free <small>· v3.0.15</small>
                  </span>
                  <a className="btn" href="#download">
                    Download — Free
                  </a>
                  <a className="btn btn-ghost" href="#details">
                    Full details
                  </a>
                </div>
                <p className="hash" style={{ marginTop: 16 }}>
                  Installer SHA256: {SHA256}
                </p>
              </article>

              <article className="card reveal">
                <div className="card-top">
                  <span className="badge badge-soon">Coming soon</span>
                  <span className="badge badge-app">Premiere Pro</span>
                </div>
                <h3>Bangla Caption Tool</h3>
                <p>
                  Bangla captions that stay readable — correct conjuncts,
                  clean styling, and one-click placement on the timeline.
                </p>
              </article>

              <article className="card reveal">
                <div className="card-top">
                  <span className="badge badge-soon">Coming soon</span>
                  <span className="badge badge-app">Premiere Pro</span>
                </div>
                <h3>Silence Cutter</h3>
                <p>
                  Find the dead air in talking-head videos and cut it in one
                  pass, so the rough cut takes minutes, not hours.
                </p>
              </article>

              <article className="card reveal">
                <div className="card-top">
                  <span className="badge badge-soon">Coming soon</span>
                  <span className="badge badge-app">Premiere Pro</span>
                </div>
                <h3>Reels Safe Zone</h3>
                <p>
                  See exactly where captions, buttons and the profile overlay
                  will cover your 9:16 video — before you export it.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="section" id="how" style={{ background: "var(--bg-2)" }}>
          <div className="wrap">
            <p className="kicker reveal">How it works</p>
            <h2 className="reveal">From download to editing in minutes</h2>
            <p className="section-sub reveal">
              No account, no licence key, no payment for Creative Shelf.
            </p>
            <div className="steps">
              <div className="step reveal">
                <div className="step-num">1</div>
                <h3>Enter your email and download</h3>
                <p>
                  Leave your email below and the Creative Shelf zip downloads
                  right away. We only use it to tell you about new versions.
                </p>
              </div>
              <div className="step reveal">
                <div className="step-num">2</div>
                <h3>Close Adobe apps and run the installer</h3>
                <p>
                  Close Premiere Pro and After Effects completely, then run
                  the Setup.exe inside the zip and choose Install.
                </p>
              </div>
              <div className="step reveal">
                <div className="step-num">3</div>
                <h3>Open it in Adobe</h3>
                <p>
                  Open Premiere Pro or After Effects and go to Window &gt;
                  Extensions &gt; Creative Shelf. Your shelf is ready.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* DETAIL */}
        <section className="section" id="details">
          <div className="wrap">
            <p className="kicker reveal">Creative Shelf — details</p>
            <h2 className="reveal">What is inside the download?</h2>
            <p className="section-sub reveal">
              One zip, everything you need. Nothing else to install.
            </p>
            <div className="detail">
              <div className="panel reveal">
                <h3>Overview</h3>
                <p>
                  Creative Shelf v3.0.15 is a CEP extension panel for
                  Premiere Pro (<code>com.shamim.codex.sfxshelf</code>) and
                  After Effects (<code>com.shamim.codex.creativeshelf</code>).
                  It installs both panels from one installer.
                </p>
                <h3>Highlights</h3>
                <ul>
                  <li>Link folders from anywhere on your PC and browse them inside Adobe.</li>
                  <li>Build collections and star favourites so your best assets are one click away.</li>
                  <li>Keep notes on folders and assets.</li>
                  <li>Gradient samples included for After Effects.</li>
                  <li>LumetriPreview in Premiere Pro — preview a look before you apply it.</li>
                  <li>Repair install updates the panels and keeps your data.</li>
                </ul>
              </div>
              <div className="panel reveal">
                <h3>Requirements</h3>
                <ul>
                  <li>Windows 10 / 11</li>
                  <li>Adobe Premiere Pro or Adobe After Effects</li>
                  <li>Close both Adobe apps before installing or updating</li>
                </ul>
                <h3>What is preserved on update</h3>
                <p>
                  Updating with Repair keeps your added folder links,
                  collections, favourites, notes and settings.
                </p>
                <h3>What is in the zip</h3>
                <ul>
                  <li>01-READ-ME-FIRST-BN.txt — install guide in Bangla</li>
                  <li>02-Creative-Shelf-v3.0.15-Setup.exe — the installer</li>
                  <li>03-SHA256.txt — checksum of the installer</li>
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
                <p className="kicker">Free download</p>
                <h2>Get Creative Shelf v3.0.15</h2>
                <p>
                  Free for Windows — Premiere Pro + After Effects. The zip
                  contains the installer, the Bangla install guide and the
                  checksum file.
                </p>
                <p className="fineprint">
                  Download starts now. Leave your email to hear about new
                  versions. Your email is saved in this browser only for now
                  — no email is sent from this page yet.
                </p>
              </div>
              <div>
                <form onSubmit={handleDownload} noValidate>
                  <label
                    htmlFor="ct-email"
                    style={{ fontWeight: 700, fontSize: 14 }}
                  >
                    Your email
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
                      Download
                    </button>
                  </div>
                  {error && <p className="form-error">{error}</p>}
                  {done && (
                    <div className="form-ok">
                      Your download has started. If it did not start,{" "}
                      <a href={DOWNLOAD_URL} download>
                        click here to download the zip again
                      </a>
                      . Your email was saved on this device only — no email
                      was sent yet.
                    </div>
                  )}
                </form>
                <p className="fineprint">
                  File: Creative-Shelf-v3.0.15.zip (362 KB) · Windows only ·
                  No auto-update inside the plugin yet — check this page for
                  new versions.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="section" id="faq" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <p className="kicker reveal">FAQ</p>
            <h2 className="reveal">Questions, answered</h2>
            <div className="faq-list reveal">
              <details>
                <summary>Is Creative Shelf really free?</summary>
                <p>
                  Yes. Creative Shelf v3.0.15 is free, with no licence key
                  and no subscription. Future plugins on this store may be
                  paid — they will be marked clearly with their price.
                </p>
              </details>
              <details>
                <summary>Does it work on Mac?</summary>
                <p>
                  No. Creative Shelf v3.0.15 is Windows-only. The installer
                  is a Windows .exe and there is no macOS build yet.
                </p>
              </details>
              <details>
                <summary>Will my collections be lost when I update?</summary>
                <p>
                  No. Updating with Repair in the installer keeps your added
                  folder links, collections, favourites, notes and settings.
                </p>
              </details>
              <details>
                <summary>How do I update to a new version?</summary>
                <p>
                  Download the new zip from this page, close Premiere Pro and
                  After Effects, run the new Setup.exe and choose Repair.
                  There is no automatic update inside the plugin yet.
                </p>
              </details>
              <details>
                <summary>Do I need an account?</summary>
                <p>
                  No. You only leave an email if you want to hear about new
                  versions. The plugin itself needs no account.
                </p>
              </details>
              <details>
                <summary>What if the panel does not appear in Adobe?</summary>
                <p>
                  Make sure both Adobe apps were fully closed during install,
                  then open Premiere Pro or After Effects and check Window
                  &gt; Extensions &gt; Creative Shelf. If it is still missing,
                  run the installer again and choose Repair.
                </p>
              </details>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap footer-inner">
          <div>
            <b style={{ color: "var(--text)" }}>Creative Tools</b> by Shamim
            Ahmad — Plugins, Presets &amp; Tools for Editors.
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
