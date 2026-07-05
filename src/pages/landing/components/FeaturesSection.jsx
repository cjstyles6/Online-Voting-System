import { motion } from 'framer-motion';

const features = [
  { title: 'Identity verified', desc: 'Students authenticate with university credentials and one-time codes.' },
  { title: 'Real-time results', desc: 'Live tallies update the moment polls close, with no overnight waiting.' },
  { title: 'Rich analytics', desc: 'Turnout, demographics, and engagement insights for administrators.' },
  { title: 'Vote anywhere', desc: 'A polished mobile experience that works on any device, anytime.' },
  { title: 'Auditable trail', desc: 'Every action is signed and logged for a full post-election audit.' },
  { title: 'Smart notifications', desc: 'Email and in-app reminders so no student misses the vote.' },
];

export function FeatureSection() {
  return (
    <section id="features" className="bg-background py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Features</span>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
            Everything you need to run a flawless election
          </h2>
          <p className="mt-4 text-muted-foreground">
            Purpose-built for student government, club elections, and university-wide referenda.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
              <motion.div
                className="group rounded-2xl border bg-card p-6 transition hover:-translate-y-1"
                initial={{ opacity: 0, y: 18 }}
                key={feature.title}
                style={{ boxShadow: 'var(--shadow-card)' }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                viewport={{ once: true, margin: '-80px' }}
                whileInView={{ opacity: 1, y: 0 }}
              >
                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                  {String(index + 1).padStart(2, '0')}
                </div>
                <h3 className="mt-5 text-lg font-semibold tracking-tight text-foreground">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.desc}</p>
              </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
