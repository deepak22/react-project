import type { Metadata } from "next";
import ContactLine from "@/components/ContactLine";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with the team behind Photo Frame Generator.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <LegalPage title="Contact us">
      <p>
        We&apos;d love to hear from you: questions, bug reports, feature ideas, or a request about your
        data.
      </p>
      <h2>Email</h2>
      <p>
        Write to <ContactLine />. We aim to reply within a few business days.
      </p>
      <h2>Reporting a problem</h2>
      <p>
        If something doesn&apos;t work, please tell us your device, your browser and what you were
        trying to do. A screenshot helps a lot.
      </p>
      <h2>Copyright or content concerns</h2>
      <p>
        If you believe something on this site infringes your rights, email us with the page address
        and a short description and we will look into it promptly.
      </p>
    </LegalPage>
  );
}
