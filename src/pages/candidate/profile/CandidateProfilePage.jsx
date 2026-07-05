import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from 'framer-motion';
import { CandidateAccessState } from '@/components/candidate/CandidateAccessState.jsx';
import { CandidateProfileCard } from '@/components/candidate/CandidateProfileCard.jsx';
import { CandidateProfileForm } from '@/components/candidate/forms/CandidateProfileForm.jsx';
import { useUpdateCandidateProfile } from '@/hooks/mutations/useUpdateCandidateProfile.js';
import { useCandidateProfile } from '@/hooks/queries/useCandidateProfile.js';

export function CandidateProfilePage() {
  const rootRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const { data, error, isError, isLoading } = useCandidateProfile();
  const updateProfile = useUpdateCandidateProfile();
  const candidateProfile = data?.profile;
  const campaignWindow = data?.campaignWindow;
  const profileFormDefaults = useMemo(
    () => ({
      bannerImage: candidateProfile?.campaignLinks?.bannerImage || '',
      bio: candidateProfile?.bio || '',
      displayName: candidateProfile?.displayName || '',
      email: candidateProfile?.email || '',
      imagePath: candidateProfile?.imagePath || '',
      instagram: candidateProfile?.instagram || '',
      linkedin: candidateProfile?.linkedin || '',
      manifesto: candidateProfile?.manifesto || '',
      phone: candidateProfile?.phone || '',
      slogan: candidateProfile?.slogan || '',
      website: candidateProfile?.website || '',
    }),
    [candidateProfile],
  );
  const [preview, setPreview] = useState(profileFormDefaults);
  const updatePreview = useCallback((value) => setPreview(value), []);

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
    setPreview(profileFormDefaults);
  }, [candidateProfile?.candidateId]);

  if (isLoading) {
    return <div className="candidate-reveal rounded-lg bg-white/88 p-6 text-sm font-black text-slate-500">Loading candidate profile...</div>;
  }

  if (isError) {
    return <CandidateAccessState title="Candidate profile unavailable" message={error?.message} />;
  }

  if (data?.access?.blocked || !candidateProfile) {
    return <CandidateAccessState title={data?.access?.title} message={data?.access?.message} />;
  }

  async function handleSave(values) {
    await updateProfile.mutateAsync(values);
  }

  return (
    <div ref={rootRef} className="mx-auto max-w-7xl space-y-6">
      <section className="candidate-reveal overflow-hidden rounded-lg border border-[#0b2d63]/12 bg-[#071832] p-6 text-white shadow-[0_30px_100px_rgba(8,29,63,0.24)] sm:p-8 lg:p-10">
        <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-blue-100">
          Candidate profile management
        </span>
        <h1 className="mt-5 max-w-3xl text-3xl font-black leading-tight sm:text-5xl">
          Shape the profile voters will see.
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-blue-50/78 sm:text-base">
          Manage campaign image, banner, slogan, bio, manifesto, social links, and contact details with live validation and preview.
        </p>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.12fr_0.88fr] xl:items-start">
        <CandidateProfileForm
          defaultValues={profileFormDefaults}
          disabledReason={campaignWindow?.message}
          isDisabled={campaignWindow ? !campaignWindow.isOpen : false}
          isSubmitting={updateProfile.isLoading || updateProfile.isPending}
          onPreviewChange={updatePreview}
          onSubmit={handleSave}
        />
        <div className="xl:sticky xl:top-28">
          <CandidateProfileCard preview={preview} profile={candidateProfile} />
          <article className="candidate-reveal mt-6 rounded-lg border border-white/80 bg-white/88 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">Manifesto preview</p>
            <p className="mt-3 text-sm leading-7 text-slate-600">{preview.manifesto}</p>
          </article>
        </div>
      </section>
    </div>
  );
}
