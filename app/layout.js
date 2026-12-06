import "./globals.css";
import Reveal from "./components/Reveal";

export const metadata = {
  description:
    "Creative Tools — এডিটরদের জন্য প্লাগইন, প্রিসেট ও টুল। Creative Shelf v3.0.15 ফ্রি — Premiere Pro ও After Effects-এর জন্য, Windows-এ।",
  icons: { icon: "/favicon.svg" },
  title: "Creative Tools — এডিটরদের জন্য প্লাগইন, প্রিসেট ও টুল",
};

export default function RootLayout({ children }) {
  return (
    <html lang="bn">
      <body>
        <Reveal />
        {children}
      </body>
    </html>
  );
}
