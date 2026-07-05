import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { faqItems } from '@/data/electionGuideData.js';

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="bg-slate-50 px-5 py-24 text-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.75fr_1.25fr]">
        <div data-reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">FAQ</p>
          <h2 className="mt-4 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Common election questions.
          </h2>
          <p className="mt-5 text-base leading-7 text-slate-600">
            Quick answers for students and election officers before voting begins.
          </p>
        </div>

        <div className="space-y-4">
          {faqItems.map((item, index) => {
            const isOpen = openIndex === index;

            return (
              <article
                className="rounded-lg border border-slate-200 bg-white shadow-[0_18px_60px_rgba(15,23,42,0.07)]"
                data-reveal
                key={item.question}
              >
                <button
                  className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left"
                  onClick={() => setOpenIndex(isOpen ? -1 : index)}
                  type="button"
                >
                  <span className="text-base font-bold text-slate-950">{item.question}</span>
                  <ChevronDown
                    className={`shrink-0 text-blue-700 transition ${isOpen ? 'rotate-180' : ''}`}
                    size={20}
                  />
                </button>
                {isOpen ? <p className="px-5 pb-5 text-sm leading-6 text-slate-600">{item.answer}</p> : null}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
