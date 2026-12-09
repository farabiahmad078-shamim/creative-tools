import "./globals.css";
import Reveal from "./components/Reveal";

export const metadata = {
  description:
    "Creative Tools — এডিটরদের জন্য প্লাগইন, প্রিসেট ও টুল। Creative Shelf মাত্র ৳৪৯ — Premiere Pro ও After Effects-এর জন্য, Windows-এ।",
  icons: { icon: "/favicon.svg" },
  title: "Creative Tools - RESOURCE FOR EDITORS",
};

export default function RootLayout({ children }) {
  return (
    <html lang="bn" suppressHydrationWarning>
      <head>
        {/* Apply the theme before first paint (avoids a flash): the
            saved choice wins — "dark" stays dark, anything else (or
            nothing saved) is light, the default for new visitors. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('ct-theme');document.documentElement.setAttribute('data-theme',t==='dark'?'dark':'light')}catch(e){document.documentElement.setAttribute('data-theme','light')}`,
          }}
        />
      </head>
      <body>
        <noscript>
          <style>{`.reveal{opacity:1 !important;transform:none !important;}`}</style>
        </noscript>
        <Reveal />
        {children}
      </body>
    </html>
  );
}
