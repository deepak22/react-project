const STEPS = [
  {
    emoji: "📸",
    title: "Add your photo",
    body: "Upload a picture, take a selfie or drop one in. Drag, pinch and rotate until it sits just right.",
  },
  {
    emoji: "🎨",
    title: "Pick a frame & write wishes",
    body: "Choose from six sparkling themes, three sizes (post, portrait, story) and add your own message and stickers.",
  },
  {
    emoji: "🚀",
    title: "Download or share",
    body: "Save a high-resolution PNG or send it straight to WhatsApp, Gmail, Telegram, Instagram and more.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how" className="mx-auto w-full max-w-6xl scroll-mt-8 px-4 py-20 sm:px-6">
      <div className="mx-auto mb-12 max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold-300">
          Quick &amp; easy
        </p>
        <h2 className="mt-3 font-display text-3xl font-bold sm:text-5xl">Three steps to a great card</h2>
      </div>

      <ol className="grid gap-5 sm:grid-cols-3">
        {STEPS.map((step, i) => (
          <li
            key={step.title}
            className="relative rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm transition hover:-translate-y-1 hover:border-gold-300/30 hover:bg-white/[0.07]"
          >
            <span className="absolute right-5 top-4 font-display text-5xl font-black text-white/[0.07]">
              {i + 1}
            </span>
            <span aria-hidden="true" className="text-4xl">
              {step.emoji}
            </span>
            <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-white/65">{step.body}</p>
          </li>
        ))}
      </ol>

      <p className="mx-auto mt-10 flex max-w-xl items-center justify-center gap-2 text-center text-sm text-white/55">
        <span aria-hidden="true">🔒</span>
        Your photo never leaves your device. Everything is created right here in your browser.
      </p>
    </section>
  );
}
