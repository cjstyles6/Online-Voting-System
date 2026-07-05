import { motion } from 'framer-motion';

const roles = [
  {
    name: 'Administrator',
    tagline: 'Run elections with confidence',
    points: ['Create elections', 'Manage voter rolls', 'Monitor live analytics', 'Publish certified results'],
  },
  {
    name: 'Student / Voter',
    tagline: 'Your voice, secured',
    points: ['One-tap secure login', 'Review candidates', 'Cast encrypted ballots', 'Verify your vote'],
    featured: true,
  },
  {
    name: 'Candidate',
    tagline: 'Share your platform',
    points: ['Create candidate profile', 'Publish manifesto', 'Track campaign reach', 'Receive live updates'],
  },
];

export function RolesSection() {
  return (
    <section id="roles" className="bg-background py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Built for everyone</span>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
            Tailored experiences for every role
          </h2>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {roles.map((role, index) => (
              <motion.div
                className={`rounded-2xl border p-7 ${role.featured ? 'text-primary-foreground' : 'bg-card'}`}
                initial={{ opacity: 0, y: 18 }}
                key={role.name}
                style={{
                  boxShadow: 'var(--shadow-card)',
                  background: role.featured ? 'var(--gradient-navy)' : undefined,
                }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                viewport={{ once: true, margin: '-80px' }}
                whileInView={{ opacity: 1, y: 0 }}
              >
                <div className={`text-xs font-semibold uppercase tracking-[0.18em] ${role.featured ? 'text-white/60' : 'text-primary'}`}>
                  Role {index + 1}
                </div>
                <h3 className={`mt-5 text-xl font-semibold tracking-tight ${role.featured ? 'text-white' : 'text-foreground'}`}>
                  {role.name}
                </h3>
                <p className={`mt-1 text-sm ${role.featured ? 'text-white/75' : 'text-muted-foreground'}`}>
                  {role.tagline}
                </p>
                <ul className="mt-6 space-y-3">
                  {role.points.map((point) => (
                    <li
                      className={`border-t pt-3 text-sm ${role.featured ? 'border-white/12 text-white/90' : 'border-border text-foreground'}`}
                      key={point}
                    >
                      {point}
                    </li>
                  ))}
                </ul>
              </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
