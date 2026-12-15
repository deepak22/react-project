import { CONTACT_EMAIL } from "@/lib/site";

/** The public contact e-mail (set NEXT_PUBLIC_CONTACT_EMAIL), as a mailto link. */
export default function ContactLine() {
  if (!CONTACT_EMAIL) {
    return <strong>our contact address (set NEXT_PUBLIC_CONTACT_EMAIL to display it here)</strong>;
  }
  return <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
}
