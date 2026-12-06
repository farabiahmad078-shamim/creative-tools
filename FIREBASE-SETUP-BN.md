# Firebase সেটআপ — Creative Tools অ্যাডমিন প্যানেল

অ্যাডমিন প্যানেল (`/admin`) চালু করতে Firebase যুক্ত করতে হবে। সাইটটি
এখনো Firebase ছাড়াই পুরোপুরি চলবে — Firebase না থাকলে স্টোরে আগের
মতোই Creative Shelf দেখাবে, আর ইমেইল শুধু ব্রাউজারে থাকবে। নিচের
ধাপগুলো শেষ হলেই ইমেইল সংরক্ষণ আর অ্যাডমিন প্যানেল চালু হবে।

**এই ধাপগুলো শুধু আপনাকেই করতে হবে** — Muse-এর Firebase-এ ঢোকার কোনো
উপায় নেই, আর আপনার পাসওয়ার্ড বা কনফিগ কখনো Muse-কে দেওয়ার দরকার নেই।

---

## ১. Firebase প্রজেক্ট বানান

1. [console.firebase.google.com](https://console.firebase.google.com)-এ যান — আপনার Google অ্যাকাউন্ট (shamim.visuals.bd@gmail.com) দিয়ে লগইন করুন।
2. **Add project** চাপুন → প্রজেক্টের নাম দিন **Creative Tools** → Continue।
3. Google Analytics-এর পেজে **টিক তুলে দিন** (এই স্টোরে Analytics লাগবে না) → **Create project**।

## ২. Firestore Database চালু করুন

1. বাম মেনুতে **Build → Firestore Database**-এ যান।
2. **Create database** চাপুন → **Start in production mode** বেছে নিন → Next।
3. Location: **asia-south1 (Mumbai)** বেছে নিন (বাংলাদেশের সবচেয়ে কাছের) → Enable।

## ৩. Authentication চালু করুন (অ্যাডমিন লগইন)

1. বাম মেনুতে **Build → Authentication**-এ যান → **Get started**।
2. **Sign-in method** ট্যাবে **Email/Password**-এ ক্লিক করুন → **Enable** করে দিন → Save।
3. **Users** ট্যাবে যান → **Add user** চাপুন:
   - Email: `shamim.visuals.bd@gmail.com`
   - Password: আপনার নিজের পছন্দের একটি শক্ত পাসওয়ার্ড দিন (এই পাসওয়ার্ড দিয়েই `/admin`-এ লগইন করবেন — কাউকে দেবেন না, Muse-কেও না)।
4. **Add user** চাপুন।

## ৪. ওয়েব অ্যাপের কনফিগ Vercel-এ বসান

1. Firebase Console-এ উপরে বামে গিয়ার আইকন (⚙️) → **Project settings**-এ যান।
2. নিচে **Your apps** অংশে **Web** আইকন (`</>`) চাপুন → App nickname দিন `Creative Tools` → **Register app**।
3. যে কনফিগটি দেখাবে (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId) — সেটি কপি করুন।
4. [vercel.com](https://vercel.com)-এ গিয়ে **creative-tools** প্রজেক্ট খুলুন → **Settings → Environment Variables**-এ যান।
5. নিচের ৬টি ভ্যারিয়েবল একে একে যোগ করুন (Environment: **Production** টিক দিন):
   - `NEXT_PUBLIC_FIREBASE_API_KEY` = কনফিগের `apiKey`
   - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` = কনফিগের `authDomain`
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID` = কনফিগের `projectId`
   - `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` = কনফিগের `storageBucket`
   - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` = কনফিগের `messagingSenderId`
   - `NEXT_PUBLIC_FIREBASE_APP_ID` = কনফিগের `appId`
6. **Deployments** ট্যাবে গিয়ে সর্বশেষ ডেপ্লয়মেন্টের **⋯ → Redeploy** চাপুন। (এনভায়রনমেন্ট ভ্যারিয়েবল বদলালে Redeploy না করলে সাইটে আসে না।)

## ৫. Firestore Rules বসান

1. Firebase Console-এ **Firestore Database → Rules** ট্যাবে যান।
2. সেখানকার সব মুছে রেপোর `firestore.rules` ফাইলের পুরো লেখাটি বসান।
3. **Publish** চাপুন।

নিয়মটির মানে:
- `products` — সবাই পড়তে পারবে, শুধু আপনি (অ্যাডমিন) বদলাতে পারবেন।
- `emails` — ডাউনলোড ফর্ম থেকে যে কেউ ইমেইল জমা দিতে পারবে, কিন্তু দেখতে/মুছতে পারবেন শুধু আপনি।
- `orders` — পেইড চেকআউট ফর্ম থেকে যে কেউ অর্ডার জমা দিতে পারবে, কিন্তু দেখতে/মুছতে পারবেন শুধু আপনি; অর্ডারের স্ট্যাটাস (পেন্ডিং → কনফার্মড) বদলাতে পারবেন শুধু আপনি।

## ৬. অ্যাডমিন প্যানেলে ঢুকুন

1. সাইটে যান: `https://creative-tools-shamim-ahmad.vercel.app/admin`
2. আপনার ইমেইল (`shamim.visuals.bd@gmail.com`) আর ৩ নম্বর ধাপে দেওয়া পাসওয়ার্ড দিয়ে লগইন করুন।
3. **প্রোডাক্ট** ট্যাবে গিয়ে **“Creative Shelf যোগ করো”** চাপুন — স্টোরের প্রথম প্রোডাক্ট Firestore-এ চলে আসবে। (এরপর থেকে স্টোর Firestore থেকেই প্রোডাক্ট দেখাবে।)
4. **ইমেইল** ট্যাবে ডাউনলোডকারীদের ইমেইল দেখবেন — প্রতিটি রো-তে কপি বাটন, **“সব কপি করো”** (Gmail-এর BCC-তে বসানোর জন্য), আর **CSV ডাউনলোড** আছে।
5. **অর্ডার** ট্যাবে পেইড অর্ডারগুলো দেখবেন — নাম, মোবাইল, ইমেইল, TrxID, টাকা, তারিখ আর স্ট্যাটাস; TrxID যাচাই করে ডাউনলোড লিংক পাঠানোর পর স্ট্যাটাস চেপে “কনফার্মড” করে দিন। এখানেও CSV ডাউনলোড আছে।

---

## প্রোডাক্ট যোগ করবেন যেভাবে

অ্যাডমিন প্যানেল → **প্রোডাক্ট** ট্যাব → **+ নতুন প্রোডাক্ট**:
নাম, ভার্সন, বিবরণ, ডাউনলোড লিংক (GitHub Release-এর জিপ লিংক), ছবির
লিংক, ফিচার (প্রতি লাইনে একটি) দিন → সেভ করুন। প্রোডাক্টটি সাথে
সাথে স্টোরের হোমপেজে কার্ড হিসেবে আর `/plugins/আপনার-slug` পেজে
দেখা যাবে — কোড ছোঁয়ার দরকার নেই।

## সমস্যা হলে

- **লগইন হচ্ছে না:** Authentication → Users-এ আপনার অ্যাকাউন্ট আছে কি না দেখুন, আর পাসওয়ার্ড ঠিক আছে কি না দেখুন।
- **“Firebase এখনো যুক্ত হয়নি” দেখাচ্ছে:** Vercel-এ ৬টি ভ্যারিয়েবল ঠিকমতো বসেছে কি না দেখুন, তারপর Redeploy করুন।
- **ডেটা লোড হচ্ছে না:** Firestore Rules-এ `firestore.rules` ফাইলের লেখাটি ঠিকমতো Publish হয়েছে কি না দেখুন।
- **ইমেইল জমা হচ্ছে না:** Firestore Database চালু আছে কি না আর Rules-এ `emails`-এ `allow create` আছে কি না দেখুন।

## ক্যাম্পেইন আর ব্যক্তিগত অফার

অ্যাডমিন প্যানেল → **ক্যাম্পেইন** ট্যাব:

- **ক্যাম্পেইন:** উৎসব বা নির্দিষ্ট দিনে সবাইকে ছাড় বা ফ্রি দিন —
  শিরোনাম (যেমন: ঈদ অফার), ধরন (শতাংশ ছাড় / সম্পূর্ণ ফ্রি), শুরু আর
  শেষের তারিখ-সময় দিন। চালু থাকলে স্টোরের কার্ড, প্রোডাক্ট পেজ আর
  চেকআউটে ছাড়ের দাম আপনা-আপনি দেখা যাবে; সময় শেষ হলে দাম আগের মতো
  হয়ে যাবে।
- **ব্যক্তিগত অফার:** একজনের ইমেইল দিয়ে তাকে আলাদা ছাড় বা ফ্রি দিন।
  ক্রেতা চেকআউটে সেই ইমেইল দিয়ে “যাচাই করুন” চাপলেই ছাড়টি লাগবে।
  ফ্রি হলে ক্রেতা শুধু ইমেইল দিয়ে ডাউনলোড পাবে — কোনো যাচাই লাগে না।

**জরুরি:** `firestore.rules` ফাইলে `campaigns` আর `offers`-এর নিয়ম
যোগ করা হয়েছে — Firebase Console → Firestore Database → Rules-এ
পুরো ফাইলের লেখাটি বসিয়ে **Publish** করুন, না হলে ক্যাম্পেইন আর
অফার কাজ করবে না।
