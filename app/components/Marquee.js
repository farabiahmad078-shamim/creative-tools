/* Rayhan-style feature marquee — a slow drifting band of feature
   names under the hero. Transform-only (translateX), so it is cheap
   on scroll; the track holds the set twice and loops at -50% for a
   seamless join. Decorative repetition of the feature names, so it
   is aria-hidden. Paused entirely under prefers-reduced-motion. */

const ITEMS = [
  "SFX লাইব্রেরি",
  "V-Roll কালেকশন",
  "Lumetri Preview",
  "Text FX ও গ্রেডিয়েন্ট",
  "Assets",
  "Creative Notes",
  "Favorites + Auto Relink",
];

export default function Marquee() {
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {[...ITEMS, ...ITEMS].map((item, i) => (
          <span key={i}>
            {item} <i>◆</i>
          </span>
        ))}
      </div>
    </div>
  );
}
