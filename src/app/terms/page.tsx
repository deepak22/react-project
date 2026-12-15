import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { LEGAL_UPDATED, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: `Terms of Use for ${SITE_NAME}.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Use" updated={LEGAL_UPDATED}>
      <p>
        By using {SITE_NAME} (the &ldquo;Site&rdquo;) you agree to these terms. If you don&apos;t agree,
        please don&apos;t use the Site.
      </p>
      <h2>Using the Site</h2>
      <ul>
        <li>The Site is provided free of charge, for personal and non-commercial greeting cards.</li>
        <li>
          You are responsible for the photos and text you put on a card. Only use photos you have the
          right to use, and don&apos;t create cards that are unlawful, hateful, harassing, sexually
          explicit or that infringe anyone&apos;s rights.
        </li>
        <li>Please don&apos;t attempt to disrupt, scrape or reverse engineer the Site.</li>
      </ul>
      <h2>Your content</h2>
      <p>
        Your photos are processed in your own browser and are not uploaded to us. You keep all rights
        to your photos and to the cards you create. The frames, stickers and designs provided by the
        Site may be used on the cards you make and share.
      </p>
      <h2>Advertising and third-party links</h2>
      <p>
        The Site displays advertisements served by Google AdSense, and share buttons that open
        third-party services such as WhatsApp, Gmail, Telegram, Facebook and X. We don&apos;t control
        those services and aren&apos;t responsible for their content or practices. Those names are
        trademarks of their owners, and the Site is not affiliated with them.
      </p>
      <h2>No warranty</h2>
      <p>
        The Site is provided &ldquo;as is&rdquo; without warranties of any kind. We don&apos;t
        guarantee that it will always be available or error-free, and, to the extent allowed by law,
        we are not liable for any loss arising from its use.
      </p>
      <h2>Changes</h2>
      <p>
        We may update these terms from time to time. The date at the top shows when they were last
        changed. Continuing to use the Site means you accept the updated terms.
      </p>
      <p>
        Questions? See our <a href="/contact">Contact page</a> and our <a href="/privacy">Privacy Policy</a>.
      </p>
    </LegalPage>
  );
}
