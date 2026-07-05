import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from 'framer-motion';
import { CandidateAccessState } from '@/components/candidate/CandidateAccessState.jsx';
import { useUpdateCandidateSettings } from '@/hooks/mutations/useUpdateCandidateSettings.js';
import { useCandidateSettings } from '@/hooks/queries/useCandidateSettings.js';

const settingsGroups = [
  {
    title: 'Profile visibility',
    description: 'Control how your public campaign profile appears.',
    settings: [
      { name: 'publicProfile', label: 'Public campaign profile' },
      { name: 'showSocialLinks', label: 'Show social links' },
      { name: 'showContactInfo', label: 'Show contact information' },
      { name: 'profileDisplay', label: 'Display full candidate profile' },
    ],
  },
  {
    title: 'Notification preferences',
    description: 'Choose which candidate updates should surface in this workspace.',
    settings: [
      { name: 'adminMessages', label: 'Admin communications' },
      { name: 'electionReminders', label: 'Election reminders' },
      { name: 'engagementDigest', label: 'Engagement digest' },
    ],
  },
  {
    title: 'Campaign preferences',
    description: 'Controls for candidate campaign publishing behavior.',
    settings: [
      { name: 'draftAutosave', label: 'Autosave profile drafts' },
      { name: 'mediaReview', label: 'Require media review' },
      { name: 'quietPeriodLock', label: 'Quiet period edit lock' },
      { name: 'campaignVisibility', label: 'Campaign visibility enabled' },
    ],
  },
  {
    title: 'Security and account',
    description: 'Account protection display preferences for candidate sessions.',
    settings: [
      { name: 'loginAlerts', label: 'Login alerts' },
      { name: 'twoFactor', label: 'Two-factor authentication display' },
      { name: 'activityReview', label: 'Campaign activity review' },
    ],
  },
];

function Toggle({ enabled, label, name, onChange }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-5 rounded-lg border border-slate-200 bg-white px-4 py-4 transition hover:border-blue-200">
      <span className="block text-sm font-black text-slate-950">{label}</span>
      <input
        checked={enabled}
        className="peer sr-only"
        onChange={(event) => onChange(name, event.target.checked)}
        type="checkbox"
      />
      <span className="mt-0.5 flex h-6 w-11 shrink-0 items-center rounded-full bg-slate-200 p-1 transition peer-checked:bg-[#071832]">
        <span className="h-4 w-4 rounded-full bg-white transition peer-checked:translate-x-5" />
      </span>
    </label>
  );
}

export function CandidateSettingsPage() {
  const rootRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const { data, error, isError, isLoading } = useCandidateSettings();
  const updateSettings = useUpdateCandidateSettings();
  const [settings, setSettings] = useState({});
  const [saved, setSaved] = useState(false);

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

  useEffect(() => {
    if (data?.settings) {
      setSettings(data.settings);
    }
  }, [data?.settings]);

  const handleChange = (name, value) => {
    setSettings((current) => ({ ...current, [name]: value }));
    setSaved(false);
  };

  const handleSave = async () => {
    await updateSettings.mutateAsync(settings);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  };

  if (isLoading) {
    return <div className="candidate-reveal rounded-lg bg-white/88 p-6 text-sm font-black text-slate-500">Loading candidate settings...</div>;
  }

  if (isError) {
    return <CandidateAccessState title="Candidate settings unavailable" message={error?.message} />;
  }

  if (data?.access?.blocked) {
    return <CandidateAccessState title={data?.access?.title} message={data?.access?.message} />;
  }

  return (
    <div ref={rootRef} className="mx-auto max-w-7xl space-y-6">
      <section className="candidate-reveal overflow-hidden rounded-lg border border-[#0b2d63]/12 bg-[#071832] p-6 text-white shadow-[0_30px_100px_rgba(8,29,63,0.24)] sm:p-8 lg:p-10">
        <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-blue-100">
          Candidate settings
        </span>
        <h1 className="mt-5 max-w-3xl text-3xl font-black leading-tight sm:text-5xl">
          Configure campaign preferences.
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-blue-50/78 sm:text-base">
          Profile visibility, notifications, campaign preferences, and account display preferences saved to Supabase.
        </p>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        {settingsGroups.map((group) => (
          <article
            className="candidate-reveal rounded-lg border border-white/80 bg-white/88 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl"
            key={group.title}
          >
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">{group.title}</p>
            <p className="mt-2 text-sm leading-6 text-slate-500">{group.description}</p>
            <div className="mt-5 grid gap-3">
              {group.settings.map((item) => (
                <Toggle
                  enabled={settings[item.name]}
                  key={item.name}
                  label={item.label}
                  name={item.name}
                  onChange={handleChange}
                />
              ))}
            </div>
          </article>
        ))}
      </section>

      <section className="candidate-reveal sticky bottom-4 rounded-lg border border-slate-200 bg-white/92 p-4 shadow-[0_20px_70px_rgba(15,23,42,0.12)] backdrop-blur-xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-semibold text-slate-500">
            {saved ? 'Candidate settings saved to Supabase.' : 'Review candidate workspace settings.'}
          </p>
          <button
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#071832] px-5 py-2.5 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-[#0b2d63]"
            onClick={handleSave}
            disabled={updateSettings.isPending}
            type="button"
          >
            {updateSettings.isPending ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </section>
    </div>
  );
}
