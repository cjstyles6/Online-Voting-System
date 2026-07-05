import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { motion, useReducedMotion } from 'framer-motion';
import { Eye, LockKeyhole, Radio, Sparkles } from 'lucide-react';
import { CampaignChecklist } from '@/components/candidate/CampaignChecklist.jsx';
import { CandidateAccessState } from '@/components/candidate/CandidateAccessState.jsx';
import { CandidateProfileCard } from '@/components/candidate/CandidateProfileCard.jsx';
import { useCandidateProfile } from '@/hooks/queries/useCandidateProfile.js';

export function CandidateCampaignPage() {
  const rootRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const { data, error, isError, isLoading } = useCandidateProfile();
  const candidateProfile = data?.profile;
  const campaignWindow = data?.campaignWindow;
  const campaignChecklist = data?.campaignChecklist || [];
  const manifestoPillars = candidateProfile?.manifesto
    ? candidateProfile.manifesto
        .split(/[.!?]/)
        .map((part) => part.trim())
        .filter(Boolean)
        .slice(0, 3)
        .map((body, index) => ({ body, title: ['Campaign Focus', 'Student Impact', 'Representation Plan'][index] || `Point ${index + 1}` }))
    : [{ title: 'Manifesto', body: 'No manifesto has been published yet.' }];
  const campaignMedia = [
    { id: 'image', title: 'Candidate image', type: candidateProfile?.imagePath ? 'Image path saved' : 'No image path saved', icon: Eye },
    { id: 'banner', title: 'Campaign banner', type: candidateProfile?.campaignLinks?.bannerImage ? 'Banner path saved' : 'No banner path saved', icon: Radio },
    { id: 'links', title: 'Campaign links', type: candidateProfile?.website || candidateProfile?.instagram || candidateProfile?.linkedin ? 'Links published' : 'No public links', icon: Sparkles },
  ];

  useEffect(() => {
    if (reduceMotion || !rootRef.current) {
      return undefined;
    }

    const context = gsap.context(() => {
      gsap.fromTo(
        '.candidate-reveal',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out', stagger: 0.05 },
      );
    }, rootRef);

    return () => context.revert();
  }, [reduceMotion]);

  if (isLoading) {
    return <div className="candidate-reveal rounded-lg bg-white/88 p-6 text-sm font-black text-slate-500">Loading campaign profile...</div>;
  }

  if (isError) {
    return <CandidateAccessState title="Campaign unavailable" message={error?.message} />;
  }

  if (data?.access?.blocked || !candidateProfile) {
    return <CandidateAccessState title={data?.access?.title} message={data?.access?.message} />;
  }

  return (
    <div ref={rootRef} className="mx-auto max-w-7xl space-y-6">
      <section className="candidate-reveal overflow-hidden rounded-lg border border-[#0b2d63]/12 bg-[#071832] text-white shadow-[0_30px_100px_rgba(8,29,63,0.24)]">
        <div className="grid lg:grid-cols-[1.25fr_0.75fr]">
          <div className="p-6 sm:p-8 lg:p-10">
            <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-blue-100">
              Campaign management
            </span>
            <h1 className="mt-5 max-w-3xl text-3xl font-black leading-tight sm:text-5xl">
              Prepare your public campaign presence.
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-blue-50/78 sm:text-base">
              Review readiness, manifesto presentation, media status, public preview, checklist, and visibility settings from your Supabase profile.
            </p>
          </div>
          <motion.div
            animate={reduceMotion ? undefined : { y: [0, -6, 0] }}
            className="border-t border-white/10 bg-white/[0.07] p-6 backdrop-blur-2xl sm:p-8 lg:border-l lg:border-t-0"
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-100/72">Campaign readiness</p>
            <p className="mt-4 text-5xl font-black">{candidateProfile.campaignCompletion}%</p>
            <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/12">
              <div className="h-full rounded-full bg-cyan-200" style={{ width: `${candidateProfile.campaignCompletion}%` }} />
            </div>
          </motion.div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <CampaignChecklist items={campaignChecklist} />

        <article className="candidate-reveal rounded-lg border border-white/80 bg-white/88 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">Manifesto preview</p>
          <h2 className="mt-2 text-xl font-black text-slate-950">{candidateProfile.slogan}</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">{candidateProfile.manifesto}</p>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {manifestoPillars.map((pillar) => (
              <div className="rounded-lg bg-slate-50 p-4" key={pillar.title}>
                <Sparkles className="text-[#0b2d63]" size={18} />
                <p className="mt-3 text-sm font-black text-slate-950">{pillar.title}</p>
                <p className="mt-2 text-xs font-semibold leading-5 text-slate-500">{pillar.body}</p>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_0.85fr]">
        <article className="candidate-reveal rounded-lg border border-white/80 bg-white/88 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">Campaign media status</p>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {campaignMedia.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  className="min-h-40 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-5 text-left transition hover:-translate-y-0.5 hover:border-[#0b2d63] hover:bg-blue-50/70"
                  key={item.id}
                  type="button"
                >
                  <Icon className="text-[#0b2d63]" size={24} />
                  <p className="mt-4 text-sm font-black text-slate-950">{item.title}</p>
                  <p className="mt-1 text-xs font-semibold text-slate-500">{item.type}</p>
                </button>
              );
            })}
          </div>
        </article>

        <article className="candidate-reveal rounded-lg border border-white/80 bg-white/88 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">Visibility settings</p>
          <div className="mt-5 space-y-3">
            {[
              ['Public listing', candidateProfile.visibility, Eye],
              ['Campaign media', candidateProfile.imagePath ? 'Candidate image is saved' : 'No candidate image saved', Radio],
              ['Campaign editing', campaignWindow?.message || 'Campaign period status unavailable', LockKeyhole],
            ].map(([title, text, Icon]) => (
              <div className="flex gap-3 rounded-lg border border-slate-200 bg-white p-4" key={title}>
                <Icon className="text-[#0b2d63]" size={18} />
                <div>
                  <p className="text-sm font-black text-slate-950">{title}</p>
                  <p className="mt-1 text-xs font-semibold leading-5 text-slate-500">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <CandidateProfileCard profile={candidateProfile} />
    </div>
  );
}
