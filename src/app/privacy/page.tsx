import type { Metadata } from "next";
import ContactLine from "@/components/ContactLine";
import LegalPage from "@/components/LegalPage";
import { LEGAL_UPDATED, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${SITE_NAME} handles your data, cookies and Google AdSense advertising.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated={LEGAL_UPDATED}>
      <p>
        This policy explains what information {SITE_NAME} (the &ldquo;Site&rdquo;) handles, how
        advertising works and what choices you have.
      </p>

      <h2>Your photos and cards</h2>
      <p>
        <strong>Photos you add are never uploaded to our servers.</strong> Cards are created entirely
        inside your browser on your own device. We do not receive, store or view your photos, names or
        wishes. When you download or share a card, it is sent only to the place you choose.
      </p>

      <h2>Information we collect</h2>
      <p>
        We don&apos;t ask you to create an account and we don&apos;t collect personal information
        such as your name or e-mail address through the Site. Like most websites, our hosting provider
        (Vercel) may automatically log technical data such as IP address, browser type and the pages
        requested, for security and reliability.
      </p>

      <h2>Cookies and advertising (Google AdSense)</h2>
      <p>
        We use Google AdSense to show advertisements. Third-party vendors, including Google, use
        cookies and similar technologies to serve ads based on your prior visits to this and other
        websites.
      </p>
      <ul>
        <li>
          Google&apos;s use of advertising cookies enables it and its partners to serve ads to you
          based on your visit to this Site and/or other sites on the Internet.
        </li>
        <li>
          Google may use cookies, device identifiers and IP address to show personalised or
          non-personalised ads, limit how often you see an ad and measure ad performance.
        </li>
        <li>
          You can opt out of personalised advertising by visiting{" "}
          <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">
            Google Ads Settings
          </a>
          , or opt out of some third-party vendors&apos; use of cookies at{" "}
          <a href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer">
            aboutads.info
          </a>
          .
        </li>
        <li>
          Learn how Google uses data from sites that use its services at{" "}
          <a
            href="https://policies.google.com/technologies/partner-sites"
            target="_blank"
            rel="noopener noreferrer"
          >
            policies.google.com/technologies/partner-sites
          </a>
          .
        </li>
      </ul>

      <h2>Consent for visitors in Europe and the UK</h2>
      <p>
        If you are in the European Economic Area, the United Kingdom or Switzerland, you will be asked
        for your consent before personalised ads and non-essential cookies are used. You can change
        your choice at any time using the privacy settings link or banner that Google&apos;s consent
        tool provides, or by clearing your browser&apos;s cookies.
      </p>

      <h2>Your browser&apos;s local features</h2>
      <p>
        The Site uses your browser&apos;s camera/file picker only when you choose a photo, and your
        clipboard only when you tap &ldquo;Copy image&rdquo;. Nothing from these is sent to us.
      </p>

      <h2>Links to other services</h2>
      <p>
        Share buttons open services such as WhatsApp, Gmail, Telegram, Facebook and X. Those services
        have their own privacy policies and we are not responsible for them.
      </p>

      <h2>Children</h2>
      <p>
        The Site is a general-audience greeting-card tool and is not directed at children under 13. We
        do not knowingly collect personal information from children.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        We may update this policy from time to time. The date at the top shows the latest revision.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about this policy or a request about your data? Email <ContactLine /> or see our{" "}
        <a href="/contact">Contact page</a>.
      </p>
    </LegalPage>
  );
}
