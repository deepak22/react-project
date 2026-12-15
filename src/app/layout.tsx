import type { Metadata, Viewport } from "next";
import { Fredoka, Geist, Great_Vibes, Playfair_Display } from "next/font/google";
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

const title = "New Year Photo Frame Maker";
const description =
  "Make a sparkling New Year photo card in seconds. Add your photo, pick a frame, write your wishes, then download it or share it on WhatsApp, Gmail and social media.";

export const metadata: Metadata = {
  title: {
    default: `${title} · Create & share your New Year card`,
    template: `%s · ${title}`,
  },
  description,
  applicationName: title,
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
  },
  twitter: {
    card: "summary_large_image",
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
      </body>
    </html>
  );
}
