import PrintButton from "../components/PrintButton";

export const metadata = {
  description:
    "Creative Shelf v3.0.15 ইনস্টলেশন গাইড — Windows-এ Premiere Pro ও After Effects-এ ইনস্টল, আপডেট, Repair ও Uninstall।",
  title: "ইনস্টলেশন গাইড — Creative Shelf v3.0.15 | Creative Tools",
};

const SHA256 =
  "372BC1AA1B2CC621DC4EA6B15A0D3A906077D16CB2810C5BC9C349D2C12BB635";

export default function InstallGuide() {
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
            <h1>ইনস্টলেশন গাইড</h1>
            <p>
              Windows-এ Premiere Pro আর After Effects-এ Creative Shelf
              ইনস্টল, আপডেট আর প্রয়োজনে সরানোর পুরো প্রক্রিয়া। জিপের
              ভেতরের 01-READ-ME-FIRST-BN.txt ফাইলের ধাপগুলোই এখানে দেওয়া
              আছে।
            </p>
            <div className="guide-actions">
              <PrintButton />
              <a className="btn" href="/#download">
                Creative Shelf ডাউনলোড করুন — ফ্রি
              </a>
            </div>
          </div>

          <div className="guide-body">
            <div className="panel">
              <h2>যা যা লাগবে</h2>
              <ul>
                <li>Windows 10 বা Windows 11</li>
                <li>Adobe Premiere Pro বা Adobe After Effects (একটি থাকলেই চলবে, দুটো থাকলে দুটোতেই ইনস্টল হয়)</li>
                <li>Creative-Shelf-v3.0.15.zip — এই সাইট থেকে ডাউনলোড করা</li>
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
                  <b>জিপ ডাউনলোড করুন</b> — এই সাইটের ডাউনলোড অংশে ইমেইল
                  দিলেই Creative-Shelf-v3.0.15.zip ডাউনলোড শুরু হবে।
                </li>
                <li>
                  <b>জিপ এক্সট্রাক্ট করুন</b> — জিপে রাইট-ক্লিক করে Extract
                  করুন, তারপর “Creative Shelf v3.0.15” ফোল্ডারটি খুলুন।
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
                  <b>Setup.exe চালান</b> — 02-Creative-Shelf-v3.0.15-Setup.exe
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
              <h2>আপডেট করবেন যেভাবে</h2>
              <p>
                নতুন ভার্সন এলে এই সাইট থেকে নতুন জিপ ডাউনলোড করুন, Adobe
                অ্যাপ দুটি বন্ধ করুন, নতুন Setup.exe চালান — এবার{" "}
                <b>Repair</b> নির্বাচন করুন। Repair-ই আপডেটের সঠিক পদ্ধতি।
                Premiere Pro আর After Effects-এ টিক দেওয়া রাখুন, তারপর
                Continue - Repair চাপুন।
              </p>
              <p>
                Repair-এর বদলে Install চাপলেও নতুন ফাইল পুরোনো ফাইলের ওপর
                বসে আপডেট হবে, তবে পুরোনো ইনস্টলেশন আপডেট করতে Repair
                ব্যবহার করাই ভালো।
              </p>
              <h3>আপডেটে যা থেকে যায়</h3>
              <ul>
                <li>যোগ করা ফোল্ডার লিংক</li>
                <li>Collections</li>
                <li>Favorites</li>
                <li>Notes</li>
                <li>Settings</li>
              </ul>
              <p className="guide-tip">
                <b>জেনে রাখুন:</b> প্লাগইনের ভেতরে এখনো অটোমেটিক আপডেট
                নেই — নতুন ভার্সনের জন্য এই পেজটি দেখুন।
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
                পুরোপুরি সরাতে চাইলে ইনস্টলারটি (02-Creative-Shelf-v3.0.15-Setup.exe)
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
                  <code>02-Creative-Shelf-v3.0.15-Setup.exe</code> —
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
