import { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Bell,
  CalendarClock,
  CheckCircle2,
  Flag,
  Mail,
  Megaphone,
  ShieldCheck,
  UserRound,
  Vote,
} from 'lucide-react';
import { CampaignChecklist } from '@/components/candidate/CampaignChecklist.jsx';
import { CandidateAccessState } from '@/components/candidate/CandidateAccessState.jsx';
import { CandidateProfileCard } from '@/components/candidate/CandidateProfileCard.jsx';
import { CandidateStatsCards } from '@/components/candidate/CandidateStatsCards.jsx';
import { CandidateStatusBadge } from '@/components/candidate/CandidateStatusBadge.jsx';
import { useCandidateDashboard } from '@/hooks/queries/useCandidateDashboard.js';
import { ROUTES } from '@/constants/routes.js';

const iconMap = { BadgeCheck, Bell, CheckCircle2, Flag, Megaphone, ShieldCheck, Vote };
const quickActions = [
  { label: 'Edit Profile', description: 'Update bio and campaign links', href: ROUTES.candidate.profile, icon: UserRound },
  { label: 'Review Campaign', description: 'Check readiness and visibility', href: ROUTES.candidate.campaign, icon: Megaphone },
  { label: 'View Analytics', description: 'Inspect published result analytics', href: ROUTES.candidate.analytics, icon: BarChart3 },
  { label: 'Read Messages', description: 'Open candidate notices', href: ROUTES.candidate.messages, icon: Mail },
];

function useCandidateReveal(rootRef, selector = '.candidate-reveal') {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion || !rootRef.current) {
      return undefined;
    }

    const context = gsap.context(() => {
      gsap.fromTo(
        selector,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.64, ease: 'power3.out', stagger: 0.055 },
      );
    }, rootRef);

    return () => context.revert();
  }, [reduceMotion, rootRef, selector]);
}

function getCountdownParts(date) {
  const diff = Math.max(new Date(date).getTime() - Date.now(), 0);
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);

  return [
    ['Days', days],
    ['Hours', hours],
    ['Minutes', minutes],
  ];
}

export function CandidateDashboardPage() {
  const rootRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const { data, error, isError, isLoading } = useCandidateDashboard();
  useCandidateReveal(rootRef);
  const candidateProfile = data?.profile;
  const electionOverview = data?.electionOverview;
  const candidateStats = data?.stats || [];
  const campaignChecklist = data?.campaignChecklist || [];
  const recentActivity = data?.recentActivity || [];
  const candidateNotifications = data?.messages || [];
  const countdown = useMemo(
    () => getCountdownParts(candidateProfile?.electionDate || new Date().toISOString()),
    [candidateProfile?.electionDate],
  );

  if (isLoading) {
    return <div className="candidate-reveal rounded-lg bg-white/88 p-6 text-sm font-black text-slate-500">Loading candidate dashboard...</div>;
  }

  if (isError) {
    return <CandidateAccessState title="Candidate dashboard unavailable" message={error?.message} />;
  }

  if (data?.access?.blocked || !candidateProfile) {
    return <CandidateAccessState title={data?.access?.title} message={data?.access?.message} />;
  }

  return (
    <div ref={rootRef} className="mx-auto max-w-7xl space-y-6">
      <section className="candidate-reveal overflow-hidden rounded-lg border border-[#0b2d63]/12 bg-[#071832] text-white shadow-[0_30px_100px_rgba(8,29,63,0.24)]">
        <div className="grid lg:grid-cols-[1.35fr_0.75fr]">
          <div className="relative p-6 sm:p-8 lg:p-10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(56,189,248,0.24),transparent_30%),linear-gradient(135deg,rgba(255,255,255,0.12),transparent_40%)]" />
            <div className="relative">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-blue-100">
                <CalendarClock size={14} />
                {electionOverview.countdownLabel}
              </span>
              <h1 className="mt-5 max-w-3xl text-3xl font-black leading-tight sm:text-5xl">
                Welcome back, {candidateProfile.fullName.split(' ')[0]}.
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-blue-50/78 sm:text-base">
                Manage your campaign readiness, election overview, notifications, activity, and
                candidate analytics from one premium university campaign workspace.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <CandidateStatusBadge className="border-white/15 bg-white/10 text-white" status={candidateProfile.status} />
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold text-blue-50/80">
                  {candidateProfile.position}
                </span>
              </div>
            </div>
          </div>

          <motion.div
            animate={reduceMotion ? undefined : { backgroundPosition: ['0% 0%', '100% 100%'] }}
            className="border-t border-white/10 bg-white/[0.07] p-6 backdrop-blur-2xl sm:p-8 lg:border-l lg:border-t-0"
            style={{
              backgroundImage:
                'linear-gradient(135deg, rgba(255,255,255,0.13), rgba(255,255,255,0.04), rgba(14,165,233,0.12))',
              backgroundSize: '180% 180%',
            }}
            transition={{ duration: 11, repeat: Infinity, repeatType: 'mirror', ease: 'linear' }}
          >
            <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-100/72">Election countdown</p>
            <div className="mt-5 grid grid-cols-3 gap-3">
              {countdown.map(([label, value]) => (
                <div className="rounded-lg border border-white/10 bg-white/10 p-3 text-center" key={label}>
                  <p className="text-2xl font-black">{value}</p>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.12em] text-blue-100/65">{label}</p>
                </div>
              ))}
            </div>
            <p className="mt-5 text-sm leading-6 text-blue-50/72">{candidateProfile.votingWindow}</p>
          </motion.div>
        </div>
      </section>

      <CandidateStatsCards stats={candidateStats} />

      <section className="grid gap-6 xl:grid-cols-[1fr_0.85fr]">
        <article className="candidate-reveal rounded-lg border border-white/80 bg-white/88 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">Election overview</p>
          <h2 className="mt-2 text-xl font-black text-slate-950">{electionOverview.title}</h2>
          <div className="mt-5 grid gap-3 md:grid-cols-4">
            {electionOverview.milestones.map((item) => {
              const Icon = item.icon || iconMap[item.iconName] || Flag;

              return (
                <div className="rounded-lg bg-slate-50 p-4" key={item.label}>
                  <Icon className="text-[#0b2d63]" size={20} />
                  <p className="mt-3 text-base font-black text-slate-950">{item.value}</p>
                  <p className="mt-1 text-xs font-black uppercase tracking-[0.14em] text-slate-400">{item.label}</p>
                </div>
              );
            })}
          </div>
          <div className="mt-5 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>Voting progress</span>
              <span>{electionOverview.votingProgress}%</span>
            </div>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-white">
              <div className="h-full rounded-full bg-[#0b2d63]" style={{ width: `${electionOverview.votingProgress}%` }} />
            </div>
          </div>
        </article>

        <CandidateProfileCard profile={candidateProfile} />
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <CampaignChecklist items={campaignChecklist} />

        <article className="candidate-reveal rounded-lg border border-white/80 bg-white/88 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">Recent activity</p>
          <h2 className="mt-2 text-xl font-black text-slate-950">Campaign timeline</h2>
          <div className="mt-5 divide-y divide-slate-200/75">
            {recentActivity.map((activity) => {
              const Icon = activity.icon || iconMap[activity.iconName] || Bell;

              return (
                <div className="flex gap-4 py-4 first:pt-0 last:pb-0" key={activity.id}>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0b2d63] text-white">
                    <Icon size={17} />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-black text-slate-950">{activity.title}</p>
                      <span className="text-xs font-bold text-slate-400">{activity.time}</span>
                    </div>
                    <p className="mt-1 text-sm leading-6 text-slate-500">{activity.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </article>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <article className="candidate-reveal rounded-lg border border-white/80 bg-white/88 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">Notifications</p>
          <div className="mt-5 space-y-3">
            {candidateNotifications.map((notification) => {
              const Icon = notification.icon || iconMap[notification.iconName] || Bell;

              return (
                <div className="flex gap-3 rounded-lg border border-slate-200 bg-white p-4" key={notification.id}>
                  <Icon className="mt-0.5 text-[#0b2d63]" size={18} />
                  <div>
                    <p className="text-sm font-black text-slate-950">{notification.title}</p>
                    <p className="mt-1 text-xs font-semibold leading-5 text-slate-500">{notification.message}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        <article className="candidate-reveal rounded-lg border border-white/80 bg-white/88 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">Quick actions</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {quickActions.map((action) => {
              const Icon = action.icon;

              return (
                <Link
                  className="group rounded-lg border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-950/5"
                  key={action.label}
                  to={action.href}
                >
                  <Icon className="text-[#0b2d63]" size={20} />
                  <p className="mt-3 text-sm font-black text-slate-950">{action.label}</p>
                  <p className="mt-1 text-xs font-semibold leading-5 text-slate-500">{action.description}</p>
                  <ArrowRight className="mt-3 text-slate-300 transition group-hover:translate-x-1 group-hover:text-[#0b2d63]" size={16} />
                </Link>
              );
            })}
          </div>
        </article>
      </section>
    </div>
  );
}
