import { useEffect, useRef } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import gsap from 'gsap';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Mail } from 'lucide-react';
import { Alert } from '@/components/ui/Alert.jsx';
import { ROUTES } from '@/constants/routes.js';
import { useCandidateDetails } from '@/hooks/queries/useCandidateDetails.js';

function DetailPanel({ children, className = '' }) {
  return (
    <article
      className={`profile-reveal rounded-lg border border-white/70 bg-white/88 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl ${className}`}
    >
      {children}
    </article>
  );
}

function Metric({ label, value }) {
  return (
    <div className="border-t border-white/14 pt-4">
      <p className="text-2xl font-black">{value}</p>
      <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-100/65">
        {label}
      </p>
    </div>
  );
}

export function CandidateDetailsPage() {
  const { id } = useParams();
  const rootRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const { data: candidate, error, isError, isLoading } = useCandidateDetails(id);

  useEffect(() => {
    if (reduceMotion || !rootRef.current) {
      return undefined;
    }

    const context = gsap.context(() => {
      gsap.fromTo(
        '.profile-reveal',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.68, ease: 'power3.out', stagger: 0.045 },
      );
    }, rootRef);

    return () => context.revert();
  }, [candidate?.id, reduceMotion]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="h-11 w-44 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-80 animate-pulse rounded-lg border border-white/70 bg-white/75" />
        <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <div className="h-96 animate-pulse rounded-lg border border-white/70 bg-white/75" />
          <div className="h-96 animate-pulse rounded-lg border border-white/70 bg-white/75" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <Link
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:text-[#0b2d63]"
          to={ROUTES.student.candidates}
        >
          <ArrowLeft size={17} strokeWidth={2.4} />
          Back to candidates
        </Link>
        <Alert
          message={error?.message || 'Unable to load this candidate profile from Supabase.'}
          title="Candidate unavailable"
          type="error"
        />
      </div>
    );
  }

  if (!candidate) {
    return <Navigate replace to={ROUTES.student.candidates} />;
  }

  return (
    <div ref={rootRef} className="mx-auto max-w-7xl space-y-6">
      <Link
        className="profile-reveal inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:text-[#0b2d63]"
        to={ROUTES.student.candidates}
      >
        <ArrowLeft size={17} strokeWidth={2.4} />
        Back to candidates
      </Link>

      <section className="profile-reveal overflow-hidden rounded-lg border border-[#0b2d63]/12 bg-[#071832] text-white shadow-[0_30px_100px_rgba(8,29,63,0.24)]">
        <div className="grid lg:grid-cols-[1.35fr_0.75fr]">
          <div className="relative p-6 sm:p-8 lg:p-10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(56,189,248,0.22),transparent_30%),linear-gradient(135deg,rgba(255,255,255,0.11),transparent_38%)]" />
            <div className="relative">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-blue-100">
                  Candidate profile
                </span>
                <span className="inline-flex rounded-full border border-emerald-300/30 bg-emerald-300/12 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-emerald-100">
                  Approved
                </span>
              </div>

              <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-end">
                {candidate.imageUrl ? (
                  <motion.img
                    alt={candidate.fullName}
                    className="h-28 w-28 shrink-0 rounded-lg object-cover shadow-2xl shadow-blue-950/30"
                    animate={reduceMotion ? undefined : { y: [0, -6, 0] }}
                    src={candidate.imageUrl}
                    transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                  />
                ) : (
                  <motion.span
                    className="flex h-28 w-28 shrink-0 items-center justify-center rounded-lg bg-white text-4xl font-black text-[#071832] shadow-2xl shadow-blue-950/30"
                    animate={reduceMotion ? undefined : { y: [0, -6, 0] }}
                    transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    {candidate.initials}
                  </motion.span>
                )}
                <div>
                  <p className="text-sm font-black uppercase tracking-[0.16em] text-cyan-100/70">
                    {candidate.position}
                  </p>
                  <h1 className="mt-3 max-w-3xl text-3xl font-black leading-tight tracking-normal sm:text-5xl">
                    {candidate.fullName}
                  </h1>
                  <p className="mt-4 max-w-3xl text-lg font-bold leading-7 text-cyan-100">
                    "{candidate.slogan}"
                  </p>
                </div>
              </div>

              <p className="mt-7 max-w-4xl text-sm leading-7 text-blue-50/78 sm:text-base">
                {candidate.bio}
              </p>

              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                <Metric label="Department" value={candidate.department} />
                <Metric label="Level" value={candidate.level} />
	                <Metric label="Election" value={candidate.electionTitle} />
              </div>
            </div>
          </div>

          <motion.div
            className="border-t border-white/10 bg-white/[0.07] p-6 backdrop-blur-2xl sm:p-8 lg:border-l lg:border-t-0"
            animate={reduceMotion ? undefined : { backgroundPosition: ['0% 0%', '100% 100%'] }}
            transition={{ duration: 11, repeat: Infinity, repeatType: 'mirror', ease: 'linear' }}
            style={{
              backgroundImage:
                'linear-gradient(135deg, rgba(255,255,255,0.13), rgba(255,255,255,0.04), rgba(14,165,233,0.12))',
              backgroundSize: '180% 180%',
            }}
          >
            <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-100/72">
              Campaign snapshot
            </p>
            <h2 className="mt-3 text-2xl font-black leading-tight">{candidate.electionTitle}</h2>
            <p className="mt-4 text-sm leading-6 text-blue-50/72">
              This profile is visible to verified student voters for manifesto review before ballot
              submission.
            </p>

            <div className="mt-7">
	              <div className="flex items-center justify-between text-xs font-black uppercase tracking-[0.12em] text-blue-100/68">
	                <span>Profile completion</span>
	                <span>{candidate.profileCompletion}%</span>
	              </div>
	              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/12">
	                <motion.div
	                  className="h-full rounded-full bg-cyan-200"
	                  initial={{ width: 0 }}
	                  animate={{ width: `${candidate.profileCompletion}%` }}
	                  transition={{ duration: reduceMotion ? 0 : 0.8, ease: 'easeOut' }}
	                />
              </div>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-3 text-sm">
              <div className="border-t border-white/14 pt-4">
                <p className="text-blue-50/58">Status</p>
                <p className="mt-1 font-black">Approved</p>
              </div>
              <div className="border-t border-white/14 pt-4">
                <p className="text-blue-50/58">Ballot role</p>
                <p className="mt-1 font-black">Candidate</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <DetailPanel className="p-5 sm:p-6">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
            Manifesto
          </p>
          <h2 className="mt-2 text-2xl font-black text-slate-950">Campaign statement</h2>
          <p className="mt-5 text-sm leading-7 text-slate-600">{candidate.manifesto}</p>

          <div className="mt-7 space-y-3">
            {candidate.promises.map((promise, index) => (
              <div
                className="flex gap-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-4"
                key={promise}
              >
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#071832] text-xs font-black text-white">
                  {index + 1}
                </span>
                <p className="text-sm font-semibold leading-6 text-slate-600">{promise}</p>
              </div>
            ))}
          </div>
        </DetailPanel>

        <div className="grid gap-6">
          <DetailPanel className="p-5 sm:p-6">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
              Candidate details
            </p>
            <div className="mt-5 divide-y divide-slate-200">
              {[
                ['Full name', candidate.fullName],
                ['Position', candidate.position],
                ['Department', candidate.department],
                ['Level', candidate.level],
                ['Election', candidate.electionTitle],
              ].map(([label, value]) => (
                <div className="flex justify-between gap-5 py-3 first:pt-0 last:pb-0" key={label}>
                  <span className="text-sm font-semibold text-slate-500">{label}</span>
                  <span className="max-w-[58%] text-right text-sm font-black text-slate-800">
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </DetailPanel>

          <DetailPanel className="p-5 sm:p-6">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
              Contact
            </p>
            <a
              className="mt-5 flex min-h-11 items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-black text-slate-800 transition hover:border-blue-200 hover:text-[#0b2d63]"
              href={`mailto:${candidate.campaignLinks.email}`}
            >
              <Mail size={17} strokeWidth={2.4} />
              <span className="min-w-0 truncate">{candidate.campaignLinks.email || 'No email published'}</span>
            </a>
            <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-black text-slate-800">
              {candidate.campaignLinks.instagram || candidate.campaignLinks.twitter || candidate.campaignLinks.website || 'No social link published'}
            </div>
          </DetailPanel>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <DetailPanel className="p-5 sm:p-6">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
            Campaign readiness
          </p>
          <h2 className="mt-2 text-2xl font-black text-slate-950">Profile strength</h2>
          <div className="mt-6">
            <div className="flex items-center justify-between text-xs font-black uppercase tracking-[0.12em] text-slate-500">
	              <span>Completion</span>
	              <span>{candidate.profileCompletion}%</span>
	            </div>
	            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
	              <motion.div
	                className="h-full rounded-full bg-[#071832]"
	                initial={{ width: 0 }}
	                animate={{ width: `${candidate.profileCompletion}%` }}
	                transition={{ duration: reduceMotion ? 0 : 0.75, ease: 'easeOut' }}
	              />
            </div>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
              <p className="text-lg font-black text-slate-950">{candidate.promises.length}</p>
              <p className="mt-1 text-xs font-black uppercase tracking-[0.12em] text-slate-400">
                Promises
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
              <p className="text-lg font-black text-slate-950">Live</p>
              <p className="mt-1 text-xs font-black uppercase tracking-[0.12em] text-slate-400">
                Visibility
              </p>
            </div>
          </div>
        </DetailPanel>

        <DetailPanel className="overflow-hidden p-0">
          <div className="grid min-h-72 md:grid-cols-[0.9fr_1.1fr]">
            <div className="flex items-center justify-center bg-[#071832] p-8 text-white">
              {candidate.imageUrl ? (
                <img alt={candidate.fullName} className="h-28 w-28 rounded-lg object-cover" src={candidate.imageUrl} />
              ) : (
                <span className="flex h-28 w-28 items-center justify-center rounded-lg bg-white text-4xl font-black text-[#071832]">
                  {candidate.initials}
                </span>
              )}
            </div>
            <div className="p-5 sm:p-6">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
                Campaign media
              </p>
	              <h2 className="mt-2 text-2xl font-black text-slate-950">Campaign image</h2>
	              <p className="mt-4 text-sm leading-7 text-slate-500">
	                {candidate.imageUrl
	                  ? 'This campaign image is loaded from the candidate profile.'
	                  : 'No campaign image has been published for this candidate yet.'}
	              </p>
            </div>
          </div>
        </DetailPanel>
      </section>

	      {candidate.isElectionActive ? (
	        <section className="profile-reveal rounded-lg bg-[#071832] p-5 text-white shadow-[0_24px_80px_rgba(11,45,99,0.22)] sm:p-6">
	          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
	            <div>
	              <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-100/70">
	                Ballot action
	              </p>
	              <h2 className="mt-2 text-2xl font-black">Ready to continue voting?</h2>
	            </div>
	            <Link
	              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-black text-[#071832] transition hover:-translate-y-0.5 hover:bg-blue-50"
	              to={ROUTES.student.voteElection(candidate.electionId)}
	            >
	              Vote Now
	              <ArrowRight size={17} strokeWidth={2.4} />
	            </Link>
	          </div>
	        </section>
	      ) : null}
    </div>
  );
}
