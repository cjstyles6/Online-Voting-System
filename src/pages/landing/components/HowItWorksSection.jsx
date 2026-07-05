import { motion } from 'framer-motion';

const steps = [
  { title: 'Verify identity', desc: 'Sign in with your university account and confirm eligibility.' },
  { title: 'Review candidates', desc: 'Browse manifestos, platforms, and candidate profiles in one place.' },
  { title: 'Cast your ballot', desc: 'Submit your encrypted vote, anonymous, immutable, and verifiable.' },
  { title: 'See live results', desc: 'Track turnout and results as soon as polls officially close.' },
];

export function HowItWorksSection() {
  return (
    <section id="how" className="bg-[oklch(0.97_0.01_250)] py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">How it works</span>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
            From login to results in four simple steps
          </h2>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
              <motion.div
                className="relative rounded-2xl bg-card p-6"
                initial={{ opacity: 0, y: 18 }}
                key={step.title}
                style={{ boxShadow: 'var(--shadow-card)' }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                viewport={{ once: true, margin: '-80px' }}
                whileInView={{ opacity: 1, y: 0 }}
              >
                <div className="absolute -top-4 left-6 inline-flex h-8 items-center justify-center rounded-full bg-primary px-3 text-xs font-semibold text-primary-foreground">
                  Step {index + 1}
                </div>
                <h3 className="mt-5 text-lg font-semibold tracking-tight text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.desc}</p>
              </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
