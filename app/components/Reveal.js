"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/* One shared scroll-reveal observer for every page (home, detail and
   both guide pages). Observes .reveal elements, adds .visible once
   they enter the viewport, then stops watching them. Re-runs after
   client-side navigation so freshly rendered pages reveal too.
   CSS-only animation (opacity + transform); disabled entirely under
   prefers-reduced-motion via the .reveal rules in globals.css. */
export default function Reveal() {
  const pathname = usePathname();

  useEffect(() => {
    const els = document.querySelectorAll(".reveal:not(.visible)");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  return null;
}
