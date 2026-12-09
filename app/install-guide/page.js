import PriceText from "../components/PriceText";
import PrintButton from "../components/PrintButton";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";

export const metadata = {
  description:
    "Creative Shelf ইনস্টলেশন গাইড — Windows-এ Premiere Pro ও After Effects-এ ইনস্টল, আপডেট, Repair ও Uninstall।",
  title: "ইনস্টলেশন গাইড — Creative Shelf | Creative Tools",
};

const SHA256 =
  "AE333207292C230AE5179F43C732DAB334E1EBDDA45FEC3CE65A29F76D0F0D8A";

export default function InstallGuide() {
  return (
    <>
      <SiteHeader />

      <main className="guide-page">
        <div className="wrap">
          <a className="back-link" href="/">← Creative Tools-এ ফিরুন</a>
          <div className="guide-head reveal">
            <p className="kicker">Creative Shelf · গাইড</p>
            <h1>ইনস্টলেশন গাইড</h1>
            <p>
              Windows-এ Premiere Pro আর After Effects-এ Creative Shelf
              ইনস্টল, আপডেট আর প্রয়োজনে সরানোর পুরো প্রক্রিয়া। জিপের
              ভেতরের 01-READ-ME-FIRST-BN.txt ফাইলের ধাপগুলোই এখানে দেওয়া
              আছে।
            </p>
            <div className="guide-actions">
              <PrintButton />
              <a className="btn" href="/plugins/creative-shelf#download">
                Creative Shelf কিনুন — <PriceText />
              </a>
            </div>
          </div>

          <div className="guide-body reveal">
            <div className="panel">
              <h2>যা যা লাগবে</h2>
              <ul>
                <li>Windows 10 বা Windows 11</li>
                <li>Adobe Premiere Pro বা Adobe After Effects (একটি থাকলেই চলবে, দুটো থাকলে দুটোতেই ইনস্টল হয়)</li>
                <li>Creative-Shelf-v1.1.2.zip — এই সাইট থেকে ডাউনলোড করা</li>
              </ul>
              <p className="guide-tip">
                <b>মনে রাখবেন:</b> ইনস্টল বা আপডেটের আগে Premiere Pro আর
                After Effects — দুটি অ্যাপই সম্পূর্ণ বন্ধ করুন। অ্যাপ খোলা
                থাকলে ইনস্টল ঠিকমতো হবে না।
              </p>
            </div>

            <div className="panel">
              <h2>ইনস্টল করার ধাপ</h2>
              <ol className="install-steps">
                <li>
                  <b>জিপ ডাউনলোড করুন</b> — চেকআউট থেকে <PriceText /> দিয়ে
                  অর্ডার করুন; TrxID যাচাইয়ের পর ডাউনলোড লিংক WhatsApp-এ
                  বা ইমেইলে পাঠানো হবে — সেখান থেকে
                  Creative-Shelf-v1.1.2.zip ডাউনলোড করুন।
                </li>
                <li>
                  <b>জিপ এক্সট্রাক্ট করুন</b> — জিপে রাইট-ক্লিক করে Extract
                  করুন, তারপর “Creative Shelf V1.1.2” ফোল্ডারটি খুলুন।
                </li>
                <li>
                  <b>গাইডটি পড়ুন (ঐচ্ছিক)</b> — ফোল্ডারের ভেতরে
                  01-READ-ME-FIRST-BN.txt ফাইলে বাংলায় ইনস্টল গাইড লেখা
                  আছে।
                </li>
                <li>
                  <b>Adobe অ্যাপ বন্ধ করুন</b> — Premiere Pro আর After
                  Effects সম্পূর্ণ বন্ধ আছে কি না দেখে নিন।
                </li>
                <li>
                  <b>Setup.exe চালান</b> — 02-Creative-Shelf-V1.1.2-Setup.exe
                  ডাবল-ক্লিক করুন। Windows SmartScreen সতর্কতা দেখালে
                  “More info” → “Run anyway” চাপুন। ইনস্টলার সাইন করা নয়,
                  তাই Windows এভাবে সতর্ক করে — এটা স্বাভাবিক।
                </li>
                <li>
                  <b>Install বেছে নিন</b> — নতুন PC-তে প্রথমবার ইনস্টল
                  করলে Install নির্বাচন করুন, প্রয়োজনীয় Adobe অ্যাপে টিক
                  দিন, তারপর Continue - Install চাপুন।
                </li>
                <li>
                  <b>প্যানেল খুলুন</b> — Premiere Pro বা After Effects চালু
                  করে যান Window &gt; Extensions &gt; Creative Shelf-এ।
                  আপনার শেলফ প্রস্তুত।
                </li>
              </ol>
            </div>

            <div className="panel">
              <h2>নতুন PC-তে ইনস্টল করবেন যেভাবে</h2>
              <p>
                নতুন আপডেট এলে প্লাগইনের উপরেই “Update available” বোতাম দেখা
                যাবে। নতুন PC-তে ইনস্টল করতে চাইলে একই লাইসেন্স কী ব্যবহার
                করুন (এক কি দিয়ে দুটি PC চালানো যায়) — একই জিপ
                ডাউনলোড করুন, Adobe অ্যাপ দুটি বন্ধ করুন, Setup.exe
                চালান — এবার <b>Install</b> নির্বাচন করুন। আগের PC-তে
                আবার ইনস্টল করতে চাইলে <b>Repair</b> বেছে নিন — Repair-ই
                সঠিক পদ্ধতি। Premiere Pro আর After Effects-এ টিক দেওয়া
                রাখুন, তারপর Continue - Repair চাপুন।
              </p>
              <p>
                Repair-এর বদলে Install চাপলেও ফাইল বসে যাবে, তবে আগের
                ইনস্টলেশন ঠিক করতে Repair ব্যবহার করাই ভালো।
              </p>
              <h3>Repair-এ যা থেকে যায়</h3>
              <ul>
                <li>যোগ করা ফোল্ডার লিংক</li>
                <li>Collections</li>
                <li>Favorites</li>
                <li>Notes</li>
                <li>Settings</li>
              </ul>
              <p className="guide-tip">
                <b>জেনে রাখুন:</b> নতুন আপডেট এলে প্লাগইনের উপরেই
                “Update available” বোতাম দেখা যাবে।
              </p>
            </div>

            <div className="panel">
              <h2>সমস্যা হলে</h2>
              <h3>Adobe-তে প্যানেলটি দেখা যাচ্ছে না</h3>
              <p>
                ইনস্টলের সময় Premiere Pro আর After Effects — দুটি অ্যাপই
                পুরোপুরি বন্ধ ছিল কি না দেখুন। তারপর অ্যাপ খুলে Window &gt;
                Extensions &gt; Creative Shelf দেখুন। তবু না পেলে ইনস্টলার
                আবার চালিয়ে Repair বেছে নিন।
              </p>
              <h3>Windows SmartScreen সতর্কতা দেখাচ্ছে</h3>
              <p>
                ইনস্টলারটি সাইন করা নয় বলে Windows “Windows protected your
                PC” সতর্কতা দেখায়। “More info” চাপুন, তারপর “Run anyway”
                চাপলেই ইনস্টল চলবে।
              </p>
              <h3>ইনস্টল মাঝপথে আটকে গেছে</h3>
              <p>
                Adobe অ্যাপ দুটি বন্ধ আছে কি না আবার দেখুন, তারপর ইনস্টলার
                আবার চালান। তবু সমস্যা হলে Repair দিয়ে আবার চেষ্টা করুন।
              </p>
              <h3>ফাইলটি আসল কি না যাচাই করুন</h3>
              <p>
                ইনস্টলারের SHA256 চেকসাম জিপের ভেতরের 03-SHA256.txt
                ফাইলে আছে:
              </p>
              <p className="hash">SHA256: {SHA256}</p>
            </div>

            <div className="panel">
              <h2>আনইনস্টল করবেন যেভাবে</h2>
              <p>
                পুরোপুরি সরাতে চাইলে ইনস্টলারটি (02-Creative-Shelf-V1.1.2-Setup.exe)
                আবার চালিয়ে <b>Uninstall</b> বেছে নিন। আপনার যোগ করা
                ফোল্ডার লিংক, কালেকশন, ফেভারিট আর নোট মুছে যাবে কি না —
                আনইনস্টলের আগে দরকারি নোটের ফাইলটি আলাদা করে সংরক্ষণ করে
                রাখুন।
              </p>
            </div>

            <div className="panel">
              <h2>জিপের ভেতরে যা আছে</h2>
              <ul>
                <li>
                  <code>01-READ-ME-FIRST-BN.txt</code> — বাংলায় ইনস্টল
                  গাইড
                </li>
                <li>
                  <code>02-Creative-Shelf-V1.1.2-Setup.exe</code> —
                  ইনস্টলার (Premiere Pro + After Effects, দুই প্যানেলই)
                </li>
                <li>
                  <code>03-SHA256.txt</code> — ইনস্টলারের চেকসাম
                </li>
              </ul>
            </div>

            <div className="guide-nav">
              <a className="btn btn-ghost" href="/user-guide">
                ব্যবহারের গাইড পড়ুন →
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
