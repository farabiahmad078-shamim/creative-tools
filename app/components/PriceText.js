"use client";

import { useEffect, useState } from "react";
import {
  BUILT_IN_PRODUCT,
  fetchCampaigns,
  fetchProductBySlug,
  formatPriceBdt,
  getEffectivePrice,
} from "../../lib/products";

/* Live Creative Shelf price text (৳৪৯ in Bangla digits today) — the
   same effective price the detail page and checkout show, so one
   admin price change updates the guides too. First paint shows the
   built-in price, then the live product replaces it. For server
   pages (install guide, user guide) that cannot fetch themselves. */
export default function PriceText() {
  const [text, setText] = useState(formatPriceBdt(BUILT_IN_PRODUCT.priceBdt));
  useEffect(() => {
    let alive = true;
    Promise.all([fetchProductBySlug(BUILT_IN_PRODUCT.slug), fetchCampaigns()]).then(
      ([p, camps]) => {
        if (!alive) return;
        setText(getEffectivePrice(p || BUILT_IN_PRODUCT, camps || []).priceText);
      }
    );
    return () => {
      alive = false;
    };
  }, []);
  return <>{text}</>;
}
