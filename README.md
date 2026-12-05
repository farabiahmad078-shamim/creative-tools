# Creative Tools — বাংলায়

এডিটরদের জন্য প্লাগইন, প্রিসেট ও টুল। পুরো সাইট বাংলায় (ব্র্যান্ড ও
টেকনিক্যাল নাম ইংরেজিতে: Creative Tools, Creative Shelf, Premiere Pro,
After Effects, Windows, SHA256)।

First product: **Creative Shelf v3.0.15** — ফ্রি। Premiere Pro ও After
Effects-এর জন্য একটি CEP প্যানেল (শুধু Windows), যা লিংক করা ফোল্ডার,
কালেকশন, ফেভারিট, নোট আর গ্রেডিয়েন্ট এক শেলফে Adobe-র ভেতরে রাখে।

## লোগো ও কালার থিম

- স্টোর লোগো: `public/creative-tools-logo.png` (512×512 PNG) — গ্লসি 3D
  টুলবক্স/শেলফ মার্ক, তিন তাক, গাঢ় নেভি ব্যাকগ্রাউন্ডের ওপর violet →
  blue → cyan গ্রেডিয়েন্ট। ব্যাকগ্রাউন্ড স্বচ্ছ নয় (opaque dark navy),
  তাই লোগোটি গোলাকার কোণাসহ ডার্ক হেডার/ফুটারে বসানো হয়েছে।
- প্লাগইনের আসল লোগো: `public/creative-shelf-logo.png` (256×256 PNG,
  transparent) — ইনস্টলার থেকে নেওয়া 3D তিন-তাক শেলফ মার্ক।
- ফেভিকন: `public/favicon.svg` — একই গ্রেডিয়েন্টের সরল তিন-তাক শেলফ।
- প্যালেট: bg `#0A0A1A`, bg-2 `#0D0D1F`, violet `#7C3AED` / `#8B5CF6`,
  blue `#2563EB`, cyan `#22D3EE`, text `#F4F4F8`, muted `#B0B0C8`।

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run start
```

## Download file

The Creative Shelf installer zip is served from:

```
GitHub Release v3.0.15 asset Creative-Shelf-v3.0.15.zip (https://github.com/farabiahmad078-shamim/creative-tools/releases/download/v3.0.15/Creative-Shelf-v3.0.15.zip) — the zip is NOT committed to the repo because the GitHub push tool cannot push binary files; it is published as a Release asset.
```

SHA256 of the installer inside the zip
(`02-Creative-Shelf-v3.0.15-Setup.exe`):

```
372BC1AA1B2CC621DC4EA6B15A0D3A906077D16CB2810C5BC9C349D2C12BB635
```

## Email-gated download (current state)

The download form on the homepage asks for an email, validates it,
then starts the zip download. The email is stored in the visitor's
browser `localStorage` only. **No email is sent yet** — there is no
backend email service wired up. The copy on the site says this
honestly. Before launch, connect an email service (for example
Resend, Brevo or Mailchimp) if you want the download link emailed.

## What is NOT here yet

- No auto-update inside the plugin (Creative Shelf has no in-plugin
  update check yet — the site does not claim one exists).
- No paid checkout, no licence keys, no accounts.
- No reviews or testimonials — none are shown, because there are
  no verified ones yet.
- No macOS build — Creative Shelf is Windows-only.

## Deploy

This repo is a plain Next.js App Router site (Next 14, React 18,
plain CSS, no Tailwind). It builds with `npm run build` and can be
deployed on Vercel as a Next.js project with no extra configuration.
