export function Faqs({ faqs }: { faqs: { q: string; a: string }[] }) {
  return (
    <section aria-labelledby="faq" className="mt-14 border-t border-line pt-10">
      <h2 id="faq" className="scroll-mt-28 text-[1.75rem] leading-tight sm:text-[2rem]">
        Frequently asked questions
      </h2>
      <div className="mt-6 divide-y divide-line border-y border-line">
        {faqs.map((f) => (
          <details key={f.q} className="group">
            <summary className="flex min-h-14 items-center justify-between gap-6 py-4 text-lg font-semibold leading-snug text-ink">
              <h3 className="font-sans">{f.q}</h3>
              <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-tint text-action transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="pb-5 pr-12 text-[1.0625rem] leading-relaxed">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export const faqJsonLd = (faqs: { q: string; a: string }[]) => ({
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});
