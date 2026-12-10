/* Reusable storefront product card — same design for the built-in
   Creative Shelf and for products added later in the admin panel.
   `fresh` is true when the card arrived from Firestore after the
   first paint: it plays a small card-in animation instead of the
   scroll-reveal class (Reveal.js only observes elements present on
   mount, so late cards animate themselves). */

"use client";

import { getEffectivePrice, isPaidProduct } from "../../lib/products";
import OfferCountdown from "./OfferCountdown";
import { IconSparkle } from "./icons";

export default function ProductCard({ product, campaign = null, fresh = false, index = 0 }) {
  const detailHref = `/plugins/${product.slug}`;
  const img = product.imageUrl || "/images/hero-panel.jpg";
  const chips = (product.features || []).slice(0, 4);
  const style = fresh ? { animationDelay: `${index * 0.09}s` } : undefined;
  const paid = isPaidProduct(product);
  /* Live campaign (if any) decides the shown price — free beats
     percent; without a campaign the product's own price stands. */
  const effective = getEffectivePrice(product, campaign ? [campaign] : []);
  const priceText = effective.priceText;
  const discounted = effective.type !== "normal";
  /* No version number on the card — the user wants just the product
     name plus what it works with. versionLine is "V1.1.3 · Premiere
     Pro + After Effects" in the data, so strip a leading version
     token and keep the rest; an empty result renders nothing. */
  const versionLabel = String(
    product.versionLine || product.version || ""
  ).replace(/^[Vv]?\d[\d.]*\s*·\s*/, "");

  return (
    <article className={`product-card${fresh ? " card-in" : " reveal"}`} style={style}>
      <a
        className="product-card-img"
        href={detailHref}
        aria-label={`${product.name} — বিস্তারিত দেখুন`}
      >
        <img
          src={img}
          alt={`${product.name} — ${product.tagline || "প্লাগইন"}`}
          width={1920}
          height={1280}
          loading="lazy"
        />
        {(product.badge || priceText) && (
          <span className="product-badge-free">{priceText}</span>
        )}
      </a>
      <div className="product-card-body">
        <div className="product-card-head">
          {product.logoUrl && (
            <img
              className="product-logo"
              src={product.logoUrl}
              alt={`${product.name} লোগো`}
              width={56}
              height={56}
            />
          )}
          <div>
            <h3>{product.name}</h3>
            {versionLabel && (
              <span className="product-version">{versionLabel}</span>
            )}
          </div>
        </div>
        <p>{product.description || product.tagline || ""}</p>
        {chips.length > 0 && (
          <div className="product-chips">
            {chips.map((chip) => (
              <span key={chip}>{chip}</span>
            ))}
          </div>
        )}
        {product.meta && <p className="product-meta">{product.meta}</p>}
        <div className="product-price-row">
          <span className="product-price">
            {discounted && (
              <span className="price-old">{effective.originalPriceText}</span>
            )}
            {priceText}
          </span>
          <span className="product-price-note">
            {paid && effective.priceBdt > 0
              ? "একবারের পেমেন্ট"
              : paid
                ? "কোনো পেমেন্ট লাগবে না"
                : "ফ্রি ডাউনলোড"}
          </span>
        </div>
        {discounted && (
          <>
            <p className="campaign-line">
              <span className="campaign-title"><IconSparkle /> {effective.campaignTitle}</span>
              <span className="campaign-price">
                <span className="price-old">{effective.originalPriceText}</span>
                {priceText}
                {effective.type === "percent" ? ` (${effective.percent}% ছাড়)` : " — ফ্রি!"}
              </span>
            </p>
            <OfferCountdown endsAt={campaign?.endsAt} className="offer-countdown-block" />
          </>
        )}
        <div className="product-card-actions">
          {paid && effective.priceBdt > 0 ? (
            <a className="btn btn-pulse" href={`${detailHref}/checkout`}>
              কিনুন — {priceText}
            </a>
          ) : paid ? (
            <a className="btn btn-pulse" href={`${detailHref}/checkout`}>
              <span className="btn-arrow">↓</span> ফ্রি ডাউনলোড
            </a>
          ) : (
            <a className="btn btn-pulse" href={`${detailHref}#download`}>
              <span className="btn-arrow">↓</span> ফ্রি ডাউনলোড
            </a>
          )}
          <a className="btn btn-ghost" href={detailHref}>
            বিস্তারিত দেখুন →
          </a>
        </div>
      </div>
    </article>
  );
}
