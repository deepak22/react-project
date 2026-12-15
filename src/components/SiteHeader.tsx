export default function SiteHeader() {
  return (
    <header className="absolute inset-x-0 top-0 z-20">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <a
          href="#top"
          className="flex items-center gap-2 rounded-lg font-display text-lg font-bold tracking-tight text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-300"
        >
          <span aria-hidden="true" className="text-2xl">
            ✨
          </span>
          NewYear Frames
        </a>
        <nav aria-label="Primary" className="flex items-center gap-1 text-sm font-medium sm:gap-3">
          <a
            href="#how"
            className="hidden rounded-full px-3 py-2 text-white/70 transition hover:text-white focus-visible:outline-2 focus-visible:outline-gold-300 sm:inline-block"
          >
            How it works
          </a>
          <a
            href="#maker"
            className="rounded-full border border-gold-300/40 bg-gold-300/10 px-4 py-2 text-gold-100 transition hover:bg-gold-300/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
          >
            Make a card
          </a>
        </nav>
      </div>
    </header>
  );
}
