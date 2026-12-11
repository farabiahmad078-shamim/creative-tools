"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/* One shared scroll-reveal observer for every page (home, detail and
   both guide pages). Observes .reveal elements, adds .visible once
   they enter the viewport, then stops watching them. Re-runs after
   client-side navigation so freshly rendered pages reveal too, and a
   MutationObserver picks up elements that mount late (e.g. content
   rendered after a Firestore fetch) — without it they would stay
   opacity:0 forever. The stagger classes (.reveal-d1..d6) are stripped once an element's
   entrance finishes, so a leftover transition-delay never slows a
   hover lift. A 1s safety pass reveals anything already in the
   viewport, in case the observer ever misses it — nothing can stay
   invisible forever. CSS-only animation (opacity + transform only —
   no shadow/filter, so the Path B scroll fix holds). Entrance feel:
   0.45s, 16px rise, 80ms cascade (rayhan-style, his call 2026-12-11:
   light and quick, under half a second); disabled entirely under
   prefers-reduced-motion via the .reveal rules in globals.css. */
const DELAY_CLASSES = ["reveal-d1", "reveal-d2", "reveal-d3", "reveal-d4", "reveal-d5", "reveal-d6"];

function reveal(el) {
  if (el.classList.contains("visible")) return;
  el.classList.add("visible");
  const cs = window.getComputedStyle(el);
  const delay = parseFloat(cs.transitionDelay) || 0;
  const duration = parseFloat(cs.transitionDuration) || 0;
  window.setTimeout(() => el.classList.remove(...DELAY_CLASSES), (delay + duration) * 1000 + 150);
}

export default function Reveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll(".reveal:not(.visible)").forEach(reveal);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            reveal(e.target);
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px 10% 0px" }
    );
    /* Observe every unrevealed element, including ones that mount
       later (e.g. the checkout pay card renders only after the
       Firestore fetch) — without this they stay opacity:0 forever. */
    const observeNew = () => {
      document.querySelectorAll(".reveal:not(.visible)").forEach((el) => {
        if (!el.__revealObserved) {
          el.__revealObserved = true;
          io.observe(el);
        }
      });
    };
    observeNew();
    /* Safety: reveal anything already in view, in case the observer missed it. */
    const safety = window.setTimeout(() => {
      document.querySelectorAll(".reveal:not(.visible)").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) reveal(el);
      });
    }, 1000);
    const mo = new MutationObserver(observeNew);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
      window.clearTimeout(safety);
    };
  }, [pathname]);

  return null;
}
