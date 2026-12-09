"use client";

import { useEffect, useState } from "react";
import { ADMIN_EMAIL, getFirebase } from "../../lib/firebase";

export default function SiteFooter({ showGuides = false }) {
  /* Admin link shows ONLY when the signed-in Firebase user is the
     admin email. Anyone else (or not signed in) never sees it. */
  const [showAdmin, setShowAdmin] = useState(false);

  /* Floating back-to-top arrow: appears once the page is scrolled
     down, one tap scrolls smoothly back to the top. */
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      /* Hide at the very bottom too — the footer "Back to top"
         link is right there, and the fab would cover its text. */
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 80;
      setShowTop(window.scrollY > 400 && !atBottom);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    let unsub = null;
    let alive = true;
    (async () => {
      const fb = await getFirebase();
      if (!fb || !alive) return;
      const { onAuthStateChanged } = await import("firebase/auth");
      if (!alive) return;
      unsub = onAuthStateChanged(fb.auth, (u) => {
        if (alive) setShowAdmin(u?.email === ADMIN_EMAIL);
      });
    })();
    return () => {
      alive = false;
      if (unsub) unsub();
    };
  }, []);
  return (
    <>
    <footer className="footer">
      <div className="wrap footer-inner">
        <div className="footer-col footer-brand">
          <a className="brand footer-brand-lockup" href="/" aria-label="Creative Tools — Home">
            <img
              className="brand-mark"
              src="/creative-tools-mark.png"
              alt="Creative Tools"
              width={257}
              height={256}
              loading="lazy"
            />
            <span className="brand-text">
              <span className="brand-name">Creative Tools</span>
              <span className="brand-tagline">Resource for Editors</span>
            </span>
          </a>
          <p>
            <b style={{ color: "var(--text)" }}>Creative Tools</b> —
            Developed by Shamim Ahmad. Plugins, presets &amp; tools for
            editors.
          </p>
        </div>
        <div className="footer-col">
          <h3>Explore</h3>
          <nav className="footer-nav" aria-label="Footer navigation">
            <a href="/">Home</a>
            <a href="/#plugins">Plugins</a>
            <a href="/#how">How it works</a>
            <a href="/plugins/creative-shelf#faq">FAQ</a>
            {showAdmin && <a href="/admin">Admin</a>}
          </nav>
          {showGuides && (
            <>
              <h3 className="footer-subhead">Creative Shelf</h3>
              <nav className="footer-nav" aria-label="Creative Shelf guides">
                <a href="/install-guide">Install Guide</a>
                <a href="/user-guide">User Guide</a>
              </nav>
            </>
          )}
        </div>
        <div className="footer-col">
          <h3>Contact</h3>
          <ul className="footer-contact">
            <li>
              <a href="mailto:shamim.visuals.bd@gmail.com">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-10 6L2 7" />
                </svg>
                shamim.visuals.bd@gmail.com
              </a>
            </li>
            <li>
              <a
                className="wa-link"
                href="https://wa.me/8801843584662"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat on WhatsApp: +880 1843-584662"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
                </svg>
                +880 1843-584662
              </a>
            </li>
            <li>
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
                Shamim Ahmad on Facebook
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>© 2026 Creative Tools</span>
        <button
          type="button"
          className="back-to-top"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          ↑ Back to top
        </button>
      </div>
    </footer>
    <button
      type="button"
      className={`to-top-fab${showTop ? " visible" : ""}`}
      aria-label="Back to top"
      title="উপরে যান"
      tabIndex={showTop ? 0 : -1}
      onClick={() =>
        window.scrollTo({
          top: 0,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "auto"
            : "smooth",
        })
      }
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5" />
        <path d="m5 12 7-7 7 7" />
      </svg>
    </button>
    </>
  );
}
