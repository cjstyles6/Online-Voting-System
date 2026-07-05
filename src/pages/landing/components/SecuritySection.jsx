import { motion } from 'framer-motion';

const pillars = [
  { title: 'End-to-end encryption', desc: 'Ballots are encrypted on your device before they ever leave it.' },
  { title: 'Anonymous by design', desc: 'Voter identity is decoupled from ballot contents, always.' },
  { title: 'Multi-factor access', desc: 'Administrators secure their accounts with required 2FA.' },
  { title: 'Independent audits', desc: 'Every election produces a verifiable, exportable audit trail.' },
];

export function SecuritySection() {
  return (
    <section
      id="security"
      className="relative overflow-hidden py-24 text-white"
      style={{ background: 'var(--gradient-navy)' }}
    >
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-2 lg:items-center">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          whileInView={{ opacity: 1, y: 0 }}
        >
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-white/70">Security</span>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
            Built on the principles of trusted elections
          </h2>
          <p className="mt-4 max-w-lg text-white/75">
            We model our platform on the same security standards used by national
            election authorities, so your campus vote is protected at every step.
          </p>

          <div className="mt-8 inline-flex items-center gap-3 rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur">
            <div className="text-sm">
              <div className="font-semibold">Zero-knowledge ballot privacy</div>
              <div className="text-white/70">Even we cannot tell who you voted for.</div>
            </div>
          </div>
        </motion.div>

        <div className="grid gap-4 sm:grid-cols-2">
          {pillars.map((pillar, index) => (
              <motion.div
                className="rounded-2xl bg-white/95 p-5 text-[oklch(0.18_0.05_260)]"
                initial={{ opacity: 0, y: 18 }}
                key={pillar.title}
                style={{ boxShadow: 'var(--shadow-card)' }}
                transition={{ duration: 0.5, delay: index * 0.06 }}
                viewport={{ once: true, margin: '-80px' }}
                whileInView={{ opacity: 1, y: 0 }}
              >
                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                  {String(index + 1).padStart(2, '0')}
                </div>
                <h3 className="mt-3 font-semibold tracking-tight">{pillar.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{pillar.desc}</p>
              </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
