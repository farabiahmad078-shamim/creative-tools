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
          title="অ্যাডমিন লগইন: লোগোতে ডাবল ক্লিক করুন"
          onClick={handleBrandClick}
        >
          <img
            className="brand-logo-horizontal"
            src="/creative-tools-logo-horizontal.png"
            alt="Creative Tools"
            width={1200}
            height={300}
            fetchpriority="high"
          />
        </a>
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
