import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `About ${SITE_NAME}: a free, private tool for making festive photo cards.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <LegalPage title={`About ${SITE_NAME}`}>
      <p>
        {SITE_NAME} is a free tool that helps you turn a photo into a sparkling greeting card for the
        New Year and other celebrations, then share it with the people you care about on WhatsApp,
        Gmail, Telegram, Instagram or any other app.
      </p>
      <h2>How it works</h2>
      <ul>
        <li>Add a photo from your device, or take a selfie on your phone.</li>
        <li>Choose a frame style, card size (post, portrait or story) and photo shape.</li>
        <li>Write your own greeting and wish, sign your name and add stickers.</li>
        <li>Download a high-resolution PNG or share it straight from your phone.</li>
      </ul>
      <h2>Your photos stay yours</h2>
      <p>
        Cards are created entirely in your browser. Your photos are never uploaded to our servers, so
        we never see them or store them.
      </p>
      <h2>Original artwork</h2>
      <p>
        Every frame, decoration and sticker on this site was drawn specifically for it. We don&apos;t
        use stock images or other people&apos;s illustrations, and the fonts we use are licensed under
        the SIL Open Font License.
      </p>
      <h2>Free, supported by ads</h2>
      <p>
        The site is free to use. To cover hosting costs we show clearly labelled advertisements from
        Google AdSense. See our <a href="/privacy">Privacy Policy</a> for details about how ads work and
        the choices you have.
      </p>
      <p>
        Questions or feedback? Visit the <a href="/contact">Contact page</a>.
      </p>
    </LegalPage>
  );
}
