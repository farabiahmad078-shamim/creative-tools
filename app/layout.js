import "./globals.css";
import Reveal from "./components/Reveal";

export const metadata = {
  description:
    "Creative Tools — এডিটরদের জন্য প্লাগইন, প্রিসেট ও টুল। Creative Shelf v3.0.15 মাত্র ৳৪৯ — Premiere Pro ও After Effects-এর জন্য, Windows-এ।",
  icons: { icon: "/favicon.svg" },
  title: "Creative Tools — এডিটরদের জন্য প্লাগইন, প্রিসেট ও টুল",
};

export default function RootLayout({ children }) {
  return (
    <html lang="bn" suppressHydrationWarning>
      <head>
        {/* Apply the saved theme before first paint (avoids a dark flash). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('ct-theme');if(t==='light'){document.documentElement.setAttribute('data-theme','light')}}catch(e){}`,
          }}
        />
      </head>
      <body>
        <Reveal />
        {children}
      </body>
    </html>
  );
}
