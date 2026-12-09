"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/#plugins", label: "Plugins" },
  { href: "/user-guide", label: "User Guide" },
  { href: "/install-guide", label: "Install" },
  { href: "/plugins/creative-shelf#faq", label: "FAQ" },
];

export default function SiteHeader() {
  const pathname = usePathname() ?? "";
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [theme, setTheme] = useState("light"); // light is the default; a saved "dark" overrides it
  /* themeReady: false until the saved choice has been read once.
     The apply effect below must not run before that — on mount the
     state is still "light", and writing it would flash the page
     light for a saved-dark visitor, undoing the <head> script. */
  const [themeReady, setThemeReady] = useState(false);

  /* Theme: read the saved choice once, then keep <html data-theme>
     and localStorage in sync. */
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("ct-theme");
      if (saved === "light" || saved === "dark") setTheme(saved);
    } catch {}
    setThemeReady(true);
  }, []);
  useEffect(() => {
    if (!themeReady) return;
    document.documentElement.setAttribute("data-theme", theme);
    try {
      window.localStorage.setItem("ct-theme", theme);
    } catch {}
  }, [theme, themeReady]);

  /* Header gains a stronger border + shadow once the page scrolls. */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Close the mobile menu when the route changes, or on Escape. */
  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open ]);

  const isActive = (href) =>
    href === "/"
      ? pathname === "/"
      : pathname === href.split("#")[0] && !href.includes("#");

  /* Logo double-click opens the admin login — the backdoor for a
     fresh browser / incognito, where the footer Admin link is hidden.
     Single click still goes home (keyboard Enter too, instantly). */
  const brandTimer = useRef(null);
  const handleBrandClick = (e) => {
    if (e.detail === 0) return; // keyboard: let the link work normally
    e.preventDefault();
    if (e.detail === 2) {
      if (brandTimer.current) clearTimeout(brandTimer.current);
      window.location.href = "/admin";
    } else if (e.detail === 1) {
      brandTimer.current = setTimeout(() => {
        window.location.href = "/";
      }, 300);
    }
  };

  return (
    <header className={`nav${scrolled ? " scrolled" : ""}`} id="top">
      <div className="wrap nav-inner">
        <a
          className="brand"
          href="/"
          aria-label="Creative Tools — Home"
          onClick={handleBrandClick}
        >
          <img
            className="brand-mark"
            src="/creative-tools-mark.png"
            alt="Creative Tools"
            width={257}
            height={256}
            fetchpriority="high"
          />
          <span className="brand-text">
            <span className="brand-name">Creative Tools</span>
            <span className="brand-tagline">Resource for Editors</span>
          </span>
        </a>
        <div className="header-actions">
          <button
            type="button"
            className="theme-toggle"
            aria-label={theme === "dark" ? "লাইট মোড চালু করুন" : "ডার্ক মোড চালু করুন"}
            title={theme === "dark" ? "লাইট মোড" : "ডার্ক মোড"}
            onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
          >
            {theme === "dark" ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z" />
              </svg>
            )}
          </button>
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="site-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
        <nav
          className={`nav-links${open ? " open" : ""}`}
          id="site-nav"
          aria-label="Main navigation"
        >
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={isActive(link.href) ? "active" : undefined}
              onClick={() => setOpen(false)}
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
