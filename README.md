# Creative Tools

Plugins, Presets & Tools for Premiere Pro & After Effects.

First product: **Creative Shelf v3.0.15** — free. A CEP panel for
Premiere Pro and After Effects (Windows only) that keeps your linked
folders, collections, favourites, notes and gradients in one shelf
inside Adobe.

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
