const FAQS = [
  {
    q: "How do I make a New Year photo card?",
    a: "Open the frame studio, add a photo from your device or take a selfie, pick a frame style and card size, write your greeting and wish, add stickers if you like, then download the finished card or share it directly.",
  },
  {
    q: "Is it really free, and do I need to sign up?",
    a: "Yes, it's free and there is no account or sign-up. The site is supported by clearly labelled advertisements.",
  },
  {
    q: "Are my photos uploaded anywhere?",
    a: "No. Your card is created entirely in your browser. Your photos are never uploaded to our servers, so nobody but you ever sees them.",
  },
  {
    q: "Which size should I choose for WhatsApp status or Instagram?",
    a: "Use Story (9:16, 1080 × 1920) for WhatsApp status and Instagram or Facebook stories, Portrait (4:5, 1080 × 1350) for Instagram and Facebook posts, and Square (1:1, 1080 × 1080) for profile pictures and chat messages.",
  },
  {
    q: "How do I send the card on WhatsApp or Gmail?",
    a: "On a phone, tap Share image and pick WhatsApp, Gmail or any other app. On a computer, download the card, or use Copy image, then attach or paste it into your chat or email. The share buttons also let you send a message with the link.",
  },
  {
    q: "Can I use the cards for other celebrations?",
    a: "Absolutely. Change the greeting and wish to suit any celebration: birthdays, anniversaries, festivals or just to say hello.",
  },
  {
    q: "Why can't I type emoji into the card text?",
    a: "Emoji look different on every phone and computer, so we leave them out of the card text to keep every card identical everywhere. Use the Stickers tab for decorations instead.",
  },
];

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

export default function Faq() {
  return (
    <section id="faq" className="mx-auto w-full max-w-3xl scroll-mt-8 px-4 py-16 sm:px-6 sm:py-20">
      <div className="mb-10 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold-300">Good to know</p>
        <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">Frequently asked questions</h2>
      </div>
      <div className="space-y-3">
        {FAQS.map((item) => (
          <details
            key={item.q}
            className="group rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 open:bg-white/[0.07]"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-300 [&::-webkit-details-marker]:hidden">
              {item.q}
              <span aria-hidden="true" className="text-xl text-gold-300 transition group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-white/70">{item.a}</p>
          </details>
        ))}
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
    </section>
  );
}
