import Link from "next/link";
import type { ReactNode } from "react";
import SiteFooter from "./SiteFooter";
import Starfield from "./Starfield";
import { SITE_NAME } from "@/lib/site";

/** Shared shell for the About / Privacy / Contact / Terms pages. No ads on these pages. */
export default function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated?: string;
  children: ReactNode;
}) {
  return (
    <>
      <Starfield />
      <header className="mx-auto flex max-w-3xl items-center justify-between px-4 py-6 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg font-display text-lg font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-300"
        >
          <span aria-hidden="true" className="text-2xl">
            ✨
          </span>
          {SITE_NAME}
        </Link>
        <Link
          href="/#maker"
          className="rounded-full border border-gold-300/40 bg-gold-300/10 px-4 py-2 text-sm font-medium text-gold-100 transition hover:bg-gold-300/20"
        >
          Make a card
        </Link>
      </header>
      <main className="mx-auto w-full max-w-3xl px-4 pb-20 pt-6 sm:px-6">
        <h1 className="font-display text-4xl font-bold sm:text-5xl">{title}</h1>
        {updated && <p className="mt-2 text-sm text-white/45">Last updated: {updated}</p>}
        <div className="mt-8 space-y-5 text-[0.95rem] leading-relaxed text-white/75 [&_a]:text-gold-200 [&_a]:underline [&_a:hover]:text-gold-100 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-white [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_strong]:text-white">
          {children}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
