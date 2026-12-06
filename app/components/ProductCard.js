/* Reusable storefront product card — same design for the built-in
   Creative Shelf and for products added later in the admin panel.
   `fresh` is true when the card arrived from Firestore after the
   first paint: it plays a small card-in animation instead of the
   scroll-reveal class (Reveal.js only observes elements present on
   mount, so late cards animate themselves). */

import { isPaidProduct } from "../../lib/products";

export default function ProductCard({ product, fresh = false, index = 0 }) {
  const detailHref = `/plugins/${product.slug}`;
  const img = product.imageUrl || "/images/hero-panel.jpg";
  const chips = (product.features || []).slice(0, 4);
  const style = fresh ? { animationDelay: `${index * 0.09}s` } : undefined;
  const paid = isPaidProduct(product);
  const priceText = product.priceText || "ফ্রি";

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
        {(product.badge || product.priceText) && (
          <span className="product-badge-free">{product.badge || product.priceText}</span>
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
            <h3>
              <a href={detailHref}>{product.name}</a>
            </h3>
            <span className="product-version">
              {product.versionLine || product.version || ""}
            </span>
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
        <div className="product-card-actions">
          {paid ? (
            <a className="btn btn-pulse" href={`${detailHref}/checkout`}>
              কিনুন — {priceText}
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
