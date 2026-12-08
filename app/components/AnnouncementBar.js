/* Slim flash-sale announcement bar (DP Market pattern) — renders ONLY
   while a live campaign exists. No campaign → nothing at all, not
   even an empty bar, so buyers never see a fake offer. */

"use client";

import { campaignIsLive } from "../../lib/products";
import OfferCountdown from "./OfferCountdown";

export default function AnnouncementBar({ campaigns = [], href = "/plugins/creative-shelf" }) {
  const live = (campaigns || []).find((c) => campaignIsLive(c));
  if (!live) return null;
  const deal =
    live.type === "free"
      ? "সম্পূর্ণ ফ্রি!"
      : live.percent > 0
        ? `${live.percent}% ছাড়`
        : "";
  return (
    <div className="announce-bar" role="status">
      <a href={href}>
        <span aria-hidden="true">🎉</span>{" "}
        <b>{live.title || "বিশেষ অফার চলছে"}</b>
        {deal && (
          <>
            {" "}— {deal}
          </>
        )}
        {live.endsAt ? (
          <>
            {" "}· <OfferCountdown endsAt={live.endsAt} />
          </>
        ) : null}{" "}
        · এখনই দেখুন →
      </a>
    </div>
  );
}
