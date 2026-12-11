"use client";

import { useEffect, useRef, useState } from "react";

import { bnDigits } from "../../lib/products";

/* Rayhan-style count-up: 0 → value when the stat scrolls into view,
   ~0.9s, ease-out cubic. Transform/opacity-free — only the text
   changes, so it costs nothing on scroll. Price is never counted
   (৳৪৯ stays static). Under prefers-reduced-motion it jumps straight
   to the final value. */
export default function CountUp({ value, duration = 900 }) {
  const ref = useRef(null);
  const [n, setN] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(value);
      return;
    }
    let raf;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now) => {
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          setN(Math.round(eased * value));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [value, duration]);

  return <span ref={ref}>{bnDigits(n)}</span>;
}
