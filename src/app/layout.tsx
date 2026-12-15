import type { Metadata, Viewport } from "next";
import { Fredoka, Geist, Great_Vibes, Playfair_Display } from "next/font/google";
import Script from "next/script";
import { ADSENSE_CLIENT, ADS_ENABLED, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Display / card fonts. The card canvas reads these CSS variables at runtime.
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

const greatVibes = Great_Vibes({
  variable: "--font-great-vibes",
  subsets: ["latin", "latin-ext"],
  weight: "400",
  display: "swap",
});

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  display: "swap",
});

const title = `${SITE_NAME}: New Year Photo Frames`;
const description =
  "Make a sparkling New Year photo card in seconds. Add your photo, pick a frame, write your wishes, then download it or share it on WhatsApp, Gmail and social media.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Lets Google AdSense match this site to the account.
  other: { "google-adsense-account": ADSENSE_CLIENT },
  title: {
    default: `${title} · Create & share your New Year card`,
    template: `%s · ${title}`,
  },
  description,
  applicationName: SITE_NAME,
  keywords: [
    "new year",
    "photo frame",
    "new year card",
    "greeting card maker",
    "whatsapp status",
    "instagram story",
  ],
  openGraph: {
    title,
    description,
    type: "website",
    siteName: SITE_NAME,
    url: "/",
  },
  twitter: {
    card: "summary",
    title,
    description,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#04061a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${playfair.variable} ${greatVibes.variable} ${fredoka.variable} h-full antialiased`}
    >
      <body className="min-h-full overflow-x-hidden bg-night-950 font-sans text-white">
        {children}
        {ADS_ENABLED && (
          <Script
            id="adsense-loader"
            async
            strategy="afterInteractive"
            crossOrigin="anonymous"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          />
        )}
      </body>
    </html>
  );
}
