import PrintButton from "../components/PrintButton";

export const metadata = {
  description:
    "Creative Shelf v3.0.15 ব্যবহারের গাইড — SFX, V-Roll কালেকশন, Assets, Favorites, Auto Relink, Creative Notes, Text FX ও গ্রেডিয়েন্ট।",
  title: "ব্যবহারের গাইড — Creative Shelf v3.0.15 | Creative Tools",
};

export default function UserGuide() {
  return (
    <>
      <header className="nav">
        <div className="wrap nav-inner">
          <a className="brand" href="/">
            <img
              className="brand-logo"
              src="/creative-tools-logo.png"
              alt="Creative Tools logo"
              width={36}
              height={36}
            />
            Creative Tools <small>এডিটরদের জন্য</small>
          </a>
          <a className="btn btn-nav" href="/#download" style={{ marginLeft: "auto" }}>
            ডাউনলোড — ফ্রি
          </a>
        </div>
      </header>

      <main className="guide-page">
        <div className="wrap">
          <a className="back-link" href="/">← Creative Tools-এ ফিরুন</a>
          <div className="guide-head">
            <p className="kicker">Creative Shelf v3.0.15 · গাইড</p>
            <h1>ব্যবহারের গাইড</h1>
            <p>
              Creative Shelf কীভাবে কাজ করে, আর প্রতিটি ফিচার দিয়ে কীভাবে
              দ্রুত এডিট করবেন — ধাপে ধাপে। প্যানেলটি খুলতে Adobe অ্যাপে যান
              Window &gt; Extensions &gt; Creative Shelf-এ।
            </p>
            <div className="guide-actions">
              <PrintButton />
              <a className="btn" href="/install-guide">
                ইনস্টলেশন গাইড দেখুন
              </a>
            </div>
          </div>

          <div className="guide-body">
            <div className="panel">
              <h2>মূল ধারণা — লিংক, কপি নয়</h2>
              <p>
                Creative Shelf আপনার ফাইলের একটি শেলফ। যেকোনো ফোল্ডার লিংক
                করুন — প্যানেল সেই ফোল্ডারের ফাইলগুলো স্ক্যান করে দেখায়, আর
                লাইব্রেরিটি মনে রাখে। আসল ফাইল কখনো প্যানেলে কপি হয় না,
                শুধু ফাইলের ঠিকানাটা সংরক্ষণ হয়। তাই আপনার হার্ডডিস্কে
                একই ফাইলের দুই কপি হয় না, আর জায়গাও নষ্ট হয় না।
              </p>
              <p>
                উপরে ট্যাব আছে — Premiere Pro-তে SFX, V-Roll, Assets আর
                Notes; After Effects-এ আরও Text FX আর Style ট্যাব। নিচে
                সার্চ বাক্স, ফোল্ডার বাছাইয়ের ড্রপডাউন, All / Favorites
                ফিল্টার আর গ্রিড/লিস্ট ভিউ আছে।
              </p>
            </div>

            <div className="panel">
              <h2>SFX লাইব্রেরি</h2>
              <p>
                আপনার সব সাউন্ড এফেক্ট এক জায়গায় — সাউন্ড খুঁজতে আর
                ফোল্ডারে ফোল্ডারে ঘুরতে হবে না।
              </p>
              <ol className="install-steps">
                <li>
                  <b>ফোল্ডার লিংক করুন</b> — SFX ট্যাবে <b>Add SFX Folder</b>{" "}
                  চাপুন, সাউন্ডের ফোল্ডারটি বেছে নিন। প্যানেল ফোল্ডার আর
                  তার ভেতরের সাবফোল্ডারের ফাইল স্ক্যান করে নেবে।
                </li>
                <li>
                  <b>শুনে নিন</b> — কার্ডে ক্লিক করলেই অডিও বাজে। ব্যবহারের
                  আগেই শুনে ঠিক করুন কোনটা দরকার।
                </li>
                <li>
                  <b>+ Add দিন</b> — সাউন্ডটি টাইমলাইনের A3 অডিও ট্র্যাকে,
                  ঠিক প্লেহেডের জায়গায় বসে যাবে। সিকোয়েন্সে তিনটির কম
                  অডিও ট্র্যাক থাকলে A3 নিজে থেকেই তৈরি হয়ে যায়।
                </li>
                <li>
                  <b>Import</b> — শুধু প্রজেক্টে আনতে চাইলে Import ব্যবহার
                  করুন, টাইমলাইনে বসবে না।
                </li>
              </ol>
              <p className="guide-tip">
                <b>খেয়াল রাখুন:</b> Premiere উপযুক্ত ফাঁকা ট্র্যাক না পেলে
                Add থেমে গিয়ে ভুল বার্তা দেখায় — অন্য ট্র্যাকের ওপর বসিয়ে
                আপনার ফুটেজ ওভাররাইট করে না।
              </p>
            </div>

            <div className="panel">
              <h2>V-Roll / B-Roll কালেকশন</h2>
              <p>
                বি-রোল ক্লিপ সাজিয়ে রাখুন কালেকশনে — এডিটের সময় শুধু
                বেছে নেওয়ার কাজ।
              </p>
              <ol className="install-steps">
                <li>
                  <b>ফোল্ডার লিংক করুন</b> — পুরো ফোল্ডার লিংক করলে তার
                  ভেতরের সব ভিডিও চলে আসে।
                </li>
                <li>
                  <b>কালেকশন বানান</b> — Choose Files দিয়ে বেছে বেছে
                  নির্দিষ্ট ভিডিও নিন; Folder Location দিয়ে পুরো ফোল্ডার
                  লিংক করে স্ক্যান করুন।
                </li>
                <li>
                  <b>সিলেক্ট করুন</b> — Ctrl বা Shift চেপে একসাথে অনেক ক্লিপ
                  সিলেক্ট করুন, Select All দিয়ে সব নিন, বা মার্কি দিয়ে
                  টেনে ধরুন। একই সিলেকশন Assets-এও চলে।
                </li>
                <li>
                  <b>টাইমলাইনে বসান</b> — ড্র্যাগ করে টানুন, বা + Add দিন।
                  ক্লিপ উপরের ফাঁকা জায়গায় বসে — নিচের ফুটেজ ওভাররাইট হয়
                  না।
                </li>
              </ol>
            </div>

            <div className="panel">
              <h2>Assets — ফাইল কপি নয়, শুধু লিংক</h2>
              <p>
                ছবি, ভিডিও, অডিও — যেকোনো অ্যাসেট লিংক করে রাখুন।
              </p>
              <ol className="install-steps">
                <li>
                  <b>ফোল্ডার লিংক করুন</b> — পুরো ফোল্ডার একবারে লিংক করুন।
                </li>
                <li>
                  <b>কালেকশন বানান</b> — নির্দিষ্ট ফাইল বেছে নিতে Collection
                  তৈরি করুন।
                </li>
                <li>
                  <b>Explorer থেকে টানুন</b> — কালেকশন সিলেক্ট করা থাকলে
                  Windows Explorer থেকে ফাইল টেনে এনে প্যানেলে ফেললেই যোগ
                  হয়ে যায়।
                </li>
              </ol>
              <p>
                শুধু আসল ফাইলের ঠিকানা সংরক্ষণ হয় — ফাইল কখনো প্যানেলে কপি
                হয় না। ফাইলটি অন্য জায়গায় সরিয়ে নিলে Auto Relink নাম আর
                সাইজ মিলিয়ে নিজে থেকেই আবার খুঁজে নেয়। আর পিসি থেকে কোনো
                লিংক করা ফোল্ডার মুছে গেলে স্ক্যানের সময় প্যানেল থেকে সেটি
                নিজে থেকেই সরে যায়।
              </p>
            </div>

            <div className="panel">
              <h2>Favorites, সার্চ আর ভিউ</h2>
              <ul>
                <li>
                  <b>হলুদ তারকা</b> — প্রিয় আইটেমে তারকা দিন; ফোল্ডারে
                  তারকা দিলে পুরো ফোল্ডারটাই পিন হয়ে যায়।
                </li>
                <li>
                  <b>ফিল্টার</b> — All দিয়ে সব দেখুন, Favorites দিয়ে শুধু
                  তারকা দেওয়া জিনিস দেখুন।
                </li>
                <li>
                  <b>সার্চ</b> — উপরের সার্চ বাক্সে লিখে এই লাইব্রেরির
                  ভেতরে খুঁজুন।
                </li>
                <li>
                  <b>ভিউ</b> — গ্রিড বা লিস্ট — যেভাবে সুবিধা সেভাবে দেখুন।
                </li>
                <li>
                  <b>লাইব্রেরি বাছাই</b> — ফোল্ডার ড্রপডাউন থেকে কোন
                  লাইব্রেরি দেখবেন বেছে নিন; All বেছে নিলে সব ফোল্ডার একসাথে
                  দেখা যায়।
                </li>
                <li>
                  <b>রিস্ক্যান</b> — ফোল্ডারে নতুন ফাইল যোগ করলে রিস্ক্যান
                  বোতাম চাপুন।
                </li>
              </ul>
            </div>

            <div className="panel">
              <h2>Creative Notes — দুই অ্যাপে একই নোট</h2>
              <p>
                আইডিয়াটা মাথায় এলেই লিখে রাখুন — Premiere Pro আর After
                Effects, দুই প্যানেলেই একই নোট দেখা যায়।
              </p>
              <ol className="install-steps">
                <li>
                  <b>ফোল্ডার বেছে নিন</b> — Notes খুলে আপনার পছন্দের যেকোনো
                  ফোল্ডার বেছে নিন। নোট একটি JSON ফাইল হিসেবে সেখানে থাকে।
                </li>
                <li>
                  <b>লিখুন</b> — New note দিয়ে নতুন নোট লিখুন। রং বদলানো
                  যায় — মিন্ট, নীল, বেগুনি, হলুদ, গোলাপি।
                </li>
                <li>
                  <b>নিজে থেকে সংরক্ষণ</b> — লেখার সাথে সাথে নোট সংরক্ষণ
                  হয়ে যায়; শব্দ আর অক্ষরের সংখ্যাও দেখা যায়।
                </li>
              </ol>
              <p className="guide-tip">
                <b>টিপস:</b> নোটের ফাইলটি নিজের ফোল্ডারে থাকে বলে ব্যাকআপ
                নেওয়া সহজ — ফাইলটি কপি করে রাখলেই নোট নিরাপদ।
              </p>
            </div>

            <div className="panel">
              <h2>Text FX ও Gradient স্যাম্পল (After Effects)</h2>
              <p>
                After Effects প্যানেলে Text FX, Text Style আর Text Preset
                ট্যাব আছে — লেখার স্টাইল সাজাতে আলাদা করে কিছু খুলতে হয় না।
              </p>
              <p>সঙ্গে ৮টি তৈরি গ্রেডিয়েন্ট স্যাম্পল আছে:</p>
              <ul>
                <li>Arctic Focus</li>
                <li>Aurora Signal</li>
                <li>Graphite Fade</li>
                <li>Mango Light</li>
                <li>Midnight Violet</li>
                <li>Ocean Pulse</li>
                <li>Rose Steel</li>
                <li>Sunset Ember</li>
              </ul>
              <p>স্যাম্পল দেখে পছন্দেরটি এক ক্লিকে ব্যবহার করুন।</p>
            </div>

            <div className="panel">
              <h2>আপডেটে আপনার ডেটা</h2>
              <p>
                ইনস্টলারে Repair দিয়ে আপডেট করলে আপনার যোগ করা ফোল্ডার
                লিংক, কালেকশন, ফেভারিট, নোট আর সেটিংস — সব থেকে যায়।
                আপডেটের পুরো প্রক্রিয়া দেখুন{" "}
                <a href="/install-guide">ইনস্টলেশন গাইডে</a>।
              </p>
            </div>

            <div className="guide-nav">
              <a className="btn btn-ghost" href="/install-guide">
                ইনস্টলেশন গাইড পড়ুন →
              </a>
              <a className="btn" href="/#download">
                Creative Shelf ডাউনলোড করুন — ফ্রি
              </a>
            </div>
          </div>
        </div>
      </main>

      <footer className="footer">
        <div className="wrap footer-inner">
          <div className="footer-brand">
            <img
              className="brand-logo"
              src="/creative-tools-logo.png"
              alt="Creative Tools লোগো"
              width={28}
              height={28}
            />
            <span>
              <b style={{ color: "var(--text)" }}>Creative Tools</b> — Developed
              by Shamim Ahmad. Plugins, presets &amp; tools for editors.
            </span>
          </div>
          <div>
            <a href="/">Home</a>
            <a href="/install-guide">Install Guide</a>
            <a href="/user-guide">User Guide</a>
            <a href="/#download">Download</a>
          </div>
        </div>
      </footer>
    </>
  );
}
