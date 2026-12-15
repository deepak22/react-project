import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="border-t border-white/10 px-4 py-10 text-center text-sm text-white/50">
      <p>
        Made with <span aria-hidden="true">✨</span>
        <span className="sr-only">sparkles</span> for a bright new year. Wishing you health, joy and
        plenty of reasons to celebrate.
      </p>
      <nav aria-label="Footer" className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
        <Link href="/about" className="text-white/60 transition hover:text-white">About</Link>
        <Link href="/privacy" className="text-white/60 transition hover:text-white">Privacy Policy</Link>
        <Link href="/terms" className="text-white/60 transition hover:text-white">Terms of Use</Link>
        <Link href="/contact" className="text-white/60 transition hover:text-white">Contact</Link>
      </nav>
      <p className="mx-auto mt-4 max-w-2xl text-xs leading-relaxed text-white/35">
        All frames, stickers and artwork are original and created for this site. Fonts: Geist,
        Playfair Display, Great Vibes and Fredoka, used under the SIL Open Font License. WhatsApp,
        Gmail, Telegram, Facebook and X are trademarks of their respective owners; this site is not
        affiliated with them.
      </p>
    </footer>
  );
}
