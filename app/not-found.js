import Link from "next/link";
import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";

export const metadata = {
  title: "পেজটি পাওয়া যায়নি — Creative Tools",
  description: "এই পেজটি খুঁজে পাওয়া গেল না। হোমপেজে ফিরে যান।",
};

/* Themed 404 — same header, footer and violet-navy canvas as the rest
   of the store, so a wrong URL never lands on a black void. */
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="wrap">
        <section className="section not-found">
          <p className="kicker">৪০৪ · পেজটি পাওয়া যায়নি</p>
          <h1>এই পেজটি খুঁজে পাওয়া গেল না</h1>
          <p className="section-sub">
            লিংকটি ভুল হতে পারে, অথবা পেজটি সরিয়ে নেওয়া হয়েছে। হোমপেজে
            ফিরে গিয়ে Creative Shelf দেখে নিন।
          </p>
          <Link className="btn" href="/">
            হোমপেজে ফিরুন
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
