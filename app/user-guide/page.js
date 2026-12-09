import PriceText from "../components/PriceText";
import PrintButton from "../components/PrintButton";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";

export const metadata = {
  description:
    "Creative Shelf ব্যবহারের গাইড — SFX, V-Roll কালেকশন, Assets, Favorites, Auto Relink, Creative Notes, Text FX, গ্রেডিয়েন্ট আর Lumetri Preview।",
  title: "ব্যবহারের গাইড — Creative Shelf | Creative Tools",
};

export default function UserGuide() {
  return (
    <>
      <SiteHeader />

      <main className="guide-page">
        <div className="wrap">
          <a className="back-link" href="/">← Creative Tools-এ ফিরুন</a>
          <div className="guide-head reveal">
            <p className="kicker">Creative Shelf · গাইড</p>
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

          <div className="guide-body reveal">
            <div className="panel">
              <h2>মূল ধারণা — লিংক, কপি নয়</h2>
              <p>
                Creative Shelf আপনার ফাইলের একটি শেলফ। যেকোনো ফোল্ডার লিংক
                করুন — প্যানেল সেই ফোল্ডারের ফাইলগুলো স্ক্যান করে দেখায়, আর
                লাইব্রেরিটি মনে রাখে। ফোল্ডার লিংক করতে বোতাম চাপলেই
                Windows Explorer উইন্ডো খুলবে — সেখানে ফোল্ডারটি বেছে নিলেই
                ভেতরের সব ফাইল নিজে থেকে লিংক হয়ে যায়। আসল ফাইল কখনো
                প্যানেলে কপি হয় না, শুধু ফাইলের ঠিকানাটা সংরক্ষণ হয়। তাই
                আপনার হার্ডডিস্কে একই ফাইলের দুই কপি হয় না, আর জায়গাও নষ্ট
                হয় না।
              </p>
              <p>
                উপরে ট্যাব আছে — Premiere Pro-তে SFX, V-Roll, Assets,
                Lumetri আর Notes; After Effects-এ আরও Text FX আর Style ট্যাব। নিচে
                সার্চ বাক্স, ফোল্ডার বাছাইয়ের ড্রপডাউন, All / Favorites
                ফিল্টার আর গ্রিড/লিস্ট ভিউ আছে।
              </p>
            </div>

            <div className="panel">
              <h2>এক জায়গায় লিংক, দুই জায়গায় দেখা</h2>
              <p>
                Premiere-তে ফোল্ডার লিংক করলে After Effects-এও সেটা দেখা
                যায় — আর উল্টোটাও হয়। SFX, V-Roll/B-Roll, Assets আর
                Lumetri ফোল্ডার, কালেকশন আর নোটস — সব দুই অ্যাপে একসাথে
                সিঙ্ক হয়, প্রায় ২ সেকেন্ডে; তখন &quot;Shared libraries
                updated&quot; মেসেজ দেখায়।
              </p>
              <p>
                দুটো অ্যাপ একসাথে খোলা না থাকলেও চলবে — লিংকটা শেয়ার
                ফাইলে জমা থাকে, পরে আরেকটা অ্যাপ খুললেই সেটা চলে আসবে।
                তাই একবার লিংক করলেই হয় — দুই জায়গায় আলাদা করে সেটআপ
                করতে হয় না।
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
                  চাপুন, Windows Explorer উইন্ডো খুলবে — সেখানে সাউন্ডের
                  ফোল্ডারটি বেছে নিন। প্যানেল ফোল্ডার আর তার ভেতরের
                  সাবফোল্ডারের ফাইল স্ক্যান করে সব নিজে থেকে লিংক করে নেবে।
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
                  <b>ফোল্ডার লিংক করুন</b> — <b>Add V-Roll Folder</b> চাপুন,
                  Windows Explorer উইন্ডো খুলবে — সেখানে ভিডিওর ফোল্ডারটি
                  বেছে নিন; ভেতরের সব ভিডিও নিজে থেকে লিংক হয়ে যাবে।
                </li>
                <li>
                  <b>কালেকশন বানান</b> — New Collection দিয়ে কালেকশন তৈরি
                  করে <b>Choose Files</b> চাপুন (ফাইল বাছাইয়ের উইন্ডো
                  খুলবে — নির্দিষ্ট ভিডিও বেছে নিন), বা <b>Folder
                  Location</b> চাপুন (ফোল্ডার বাছাইয়ের উইন্ডো খুলবে — পুরো
                  ফোল্ডার লিংক করুন)।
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
              <h2>Lumetri Preview (Premiere Pro)</h2>
              <p>
                LUT-এর preview আগেই দেখে নিন, পছন্দ হলে এক ক্লিকেই ফুটেজে
                কালার অ্যাপ্লাই করুন।
              </p>
              <ol className="install-steps">
                <li>
                  <b>Lumetri ট্যাব খুলুন</b> — Premiere Pro প্যানেলে Lumetri
                  ট্যাবে যান; LUT কার্ডগুলো দেখা যাবে।
                </li>
                <li>
                  <b>Before/After দেখুন</b> — LUT কার্ডে হোভার করলেই ফুটেজের
                  Before/After প্রিভিউ দেখাবে — কালার কেমন বসবে, আগেই বুঝে
                  নিন।
                </li>
                <li>
                  <b>Apply চাপুন</b> — পছন্দের LUT-এ Apply চাপলেই এক ক্লিকেই
                  ফুটেজে কালার বসে যাবে।
                </li>
              </ol>
            </div>

            <div className="panel">
              <h2>Text FX ও Gradient স্যাম্পল (After Effects)</h2>
              <p>
                After Effects প্যানেলে Text FX, Text Style আর Text Preset
                ট্যাব আছে — লেখার স্টাইল সাজাতে আলাদা করে কিছু খুলতে হয় না।
              </p>
              <ol className="install-steps">
                <li>
                  <b>ফোল্ডার লিংক করুন</b> — <b>Add Text FX Folder</b>{" "}
                  চাপুন, Windows Explorer উইন্ডো খুলবে — সেখানে FFX
                  প্রিসেটের ফোল্ডারটি বেছে নিন; সব প্রিসেট নিজে থেকে লিংক
                  হয়ে যাবে। Text Style আর Text Preset ট্যাবেও একইভাবে
                  ফোল্ডার লিংক করুন।
                </li>
                <li>
                  <b>বসান</b> — প্রিসেটে ক্লিক করে প্রিভিউ দেখুন, তারপর এক
                  ক্লিকে সিলেক্ট করা লেয়ারে বসান।
                </li>
              </ol>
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
              <h2>Assets — ফাইল কপি নয়, শুধু লিংক</h2>
              <p>
                ছবি, ভিডিও, অডিও — যেকোনো অ্যাসেট লিংক করে রাখুন।
              </p>
              <ol className="install-steps">
                <li>
                  <b>ফোল্ডার লিংক করুন</b> — <b>Add Assets Folder</b> চাপুন,
                  Windows Explorer উইন্ডো খুলবে — সেখানে ফোল্ডারটি বেছে নিন;
                  ভেতরের সব ফাইল (ছবি, PNG, ভিডিও, অডিও) নিজে থেকে লিংক
                  হয়ে যাবে।
                </li>
                <li>
                  <b>কালেকশন বানান</b> — New Collection দিয়ে কালেকশন তৈরি
                  করে <b>Choose Files</b> চাপুন (ফাইল বাছাইয়ের উইন্ডো
                  খুলবে), বা <b>Folder Location</b> চাপুন (ফোল্ডার
                  বাছাইয়ের উইন্ডো খুলবে)।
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
              <h2>Creative Notes — দুই অ্যাপে একই নোট</h2>
              <p>
                আইডিয়াটা মাথায় এলেই লিখে রাখুন — Premiere Pro আর After
                Effects, দুই প্যানেলেই একই নোট দেখা যায়।
              </p>
              <ol className="install-steps">
                <li>
                  <b>ফোল্ডার বেছে নিন</b> — Notes খুলে ফোল্ডার বাছাইয়ের
                  বোতাম চাপুন, Windows Explorer উইন্ডো খুলবে — সেখানে
                  আপনার পছন্দের ফোল্ডারটি বেছে নিলেই সেখানে নোটের ফাইল
                  (creative-shelf-notes.json) তৈরি হয়ে যাবে।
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
              <h2>আপডেটে আপনার ডেটা</h2>
              <p>
                নতুন আপডেট এলে প্লাগইনের উপরেই “Update available” বোতাম দেখা
                যাবে — ক্লিক করে ডাউনলোড করে Repair দিয়ে ইনস্টল করুন —
                আপনার যোগ করা ফোল্ডার লিংক,
                কালেকশন, ফেভারিট, নোট আর সেটিংস সব থেকে যায়। ইনস্টলের পুরো
                প্রক্রিয়া দেখুন{" "}
                <a href="/install-guide">ইনস্টলেশন গাইডে</a>।
              </p>
            </div>

            <div className="guide-nav">
              <a className="btn btn-ghost" href="/install-guide">
                ইনস্টলেশন গাইড পড়ুন →
              </a>
              <a className="btn" href="/plugins/creative-shelf#download">
                Creative Shelf কিনুন — <PriceText />
              </a>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
