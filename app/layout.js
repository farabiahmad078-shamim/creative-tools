import "./globals.css";

export const metadata = {
  description:
    "Creative Tools builds plugins, presets and tools for video editors. Start with Creative Shelf v3.0.15 — free for Premiere Pro and After Effects on Windows.",
  title: "Creative Tools — Plugins, Presets & Tools for Editors",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
