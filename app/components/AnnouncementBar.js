/* Slim flash-sale announcement bar (DP Market pattern) — renders ONLY
   while a live campaign exists. No campaign → nothing at all, not
   even an empty bar, so buyers never see a fake offer. */

"use client";

import { bestLiveCampaign } from "../../lib/products";
import OfferCountdown from "./OfferCountdown";
import { IconSparkle } from "./icons";

export default function AnnouncementBar({ campaigns = [], href = "/plugins/creative-shelf", productSlug = "" }) {
  /* The WINNING live campaign — the same free-beats-percent pick
     the price uses — so the bar never advertises a different offer
     than the price on the page shows. Before this it took the
     first live campaign, so with a percent + a free campaign both
     live it could show the percent deal while the price said free.
     Scoped to this page's product when productSlug is given. */
  const live = bestLiveCampaign(
    productSlug ? { slug: productSlug } : null,
    campaigns
  );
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
        <IconSparkle />{" "}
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
