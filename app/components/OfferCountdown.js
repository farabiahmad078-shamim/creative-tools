/* Live offer countdown — ticks every second while a campaign runs.
   Renders nothing when there is no end date, before the first client
   paint (avoids a server/client hydration mismatch), or once the time
   runs out (the campaign is no longer live then). */

"use client";

import { useEffect, useState } from "react";
import { bnDigits } from "../../lib/products";
import { IconClock } from "./icons";

function pad2(n) {
  return String(n).padStart(2, "0");
}

export default function OfferCountdown({ endsAt, className = "" }) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (!endsAt || now === null) return null;
  const remainMs = endsAt - now;
  if (remainMs <= 0) return null;
  const total = Math.floor(remainMs / 1000);
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const units =
    days > 0
      ? `${bnDigits(days)} দিন ${bnDigits(pad2(hours))} ঘণ্টা ${bnDigits(pad2(mins))} মিনিট ${bnDigits(pad2(secs))} সেকেন্ড`
      : `${bnDigits(pad2(hours))} ঘণ্টা ${bnDigits(pad2(mins))} মিনিট ${bnDigits(pad2(secs))} সেকেন্ড`;
  return (
    <span className={`offer-countdown${className ? ` ${className}` : ""}`}>
      <span className="cd-label"><IconClock /> শেষ হতে বাকি:</span> {units}
    </span>
  );
}
