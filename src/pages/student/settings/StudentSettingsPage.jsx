import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import gsap from 'gsap';
import { motion, useReducedMotion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Alert } from '@/components/ui/Alert.jsx';
import { useToast } from '@/components/ui/Toast.jsx';
import { ROUTES } from '@/constants/routes.js';
import { usePasswordReset } from '@/hooks/mutations/usePasswordReset.js';
import { useUpdateStudentSettings } from '@/hooks/mutations/useUpdateStudentSettings.js';
import { useStudentProfile } from '@/hooks/queries/useStudentProfile.js';
import { useStudentSettings } from '@/hooks/queries/useStudentSettings.js';
import { useAuth } from '@/hooks/useAuth.js';

const settingsSchema = z.object({
  candidateUpdates: z.boolean(),
  compactDashboard: z.boolean(),
  dashboardDisplay: z.enum(['standard', 'compact', 'comfortable']),
  electionReminders: z.boolean(),
  emailNotifications: z.boolean(),
  privateProfile: z.boolean(),
  profileVisibility: z.enum(['verified_contexts', 'private', 'candidate_public']),
  reduceMotion: z.boolean(),
  resultAlerts: z.boolean(),
  sessionAlerts: z.boolean(),
  themePreference: z.enum(['system', 'light', 'dark']),
});

function Panel({ children, className = '' }) {
  return (
    <article
      className={`settings-page-reveal rounded-lg border border-white/70 bg-white/88 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl ${className}`}
    >
      {children}
    </article>
  );
}

function SettingsToggle({ description, label, name, setValue, value }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-5 rounded-lg border border-slate-200 bg-white px-4 py-4 transition hover:border-blue-200">
      <span>
        <span className="block text-sm font-black text-slate-950">{label}</span>
        <span className="mt-1 block text-sm leading-6 text-slate-500">{description}</span>
      </span>
      <input
        checked={Boolean(value)}
        className="peer sr-only"
        onChange={(event) => setValue(name, event.target.checked, { shouldDirty: true })}
        type="checkbox"
      />
      <span className="mt-1 flex h-6 w-11 shrink-0 items-center rounded-full bg-slate-200 p-1 transition peer-checked:bg-[#071832]">
        <span className="h-4 w-4 rounded-full bg-white transition peer-checked:translate-x-5" />
      </span>
    </label>
  );
}

function SelectPreference({ label, name, options, register }) {
  return (
    <label className="block rounded-lg border border-slate-200 bg-white px-4 py-4">
      <span className="block text-sm font-black text-slate-950">{label}</span>
      <select
        className="mt-3 min-h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-bold text-slate-700 outline-none focus:border-blue-700 focus:ring-4 focus:ring-blue-700/10"
        {...register(name)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function StudentSettingsPage() {
  const rootRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const { showToast } = useToast();
  const { signOut } = useAuth();
  const { data, error, isError, isLoading, refetch } = useStudentSettings();
  const { data: profileData } = useStudentProfile();
  const updateSettings = useUpdateStudentSettings();
  const passwordReset = usePasswordReset();
  const {
    formState: { isDirty, isSubmitting },
    handleSubmit,
    register,
    reset,
    setValue,
    watch,
  } = useForm({
    defaultValues: {
      candidateUpdates: true,
      compactDashboard: false,
      dashboardDisplay: 'standard',
      electionReminders: true,
      emailNotifications: false,
      privateProfile: true,
      profileVisibility: 'verified_contexts',
      reduceMotion: false,
      resultAlerts: true,
      sessionAlerts: true,
      themePreference: 'system',
    },
    resolver: zodResolver(settingsSchema),
  });
  const settings = watch();

  useEffect(() => {
    if (data?.preferences) {
      reset(data.preferences);
      window.localStorage?.setItem('studentThemePreference', data.preferences.themePreference);
      document.documentElement.dataset.studentTheme = data.preferences.themePreference;
    }
  }, [data?.preferences, reset]);

  useEffect(() => {
    if (reduceMotion || !rootRef.current) {
      return undefined;
    }

    const context = gsap.context(() => {
      gsap.fromTo(
        '.settings-page-reveal',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.68, ease: 'power3.out', stagger: 0.045 },
      );
    }, rootRef);

    return () => context.revert();
  }, [data, reduceMotion]);

  async function onSubmit(values) {
    try {
      await updateSettings.mutateAsync(values);
      window.localStorage?.setItem('studentThemePreference', values.themePreference);
      document.documentElement.dataset.studentTheme = values.themePreference;
      reset(values);
      showToast({
        message: 'Your student preferences were saved to profile metadata.',
        title: 'Settings saved',
        type: 'success',
      });
    } catch (submitError) {
      showToast({
        message: submitError?.message || 'Unable to save settings.',
        title: 'Settings update failed',
        type: 'error',
      });
    }
  }

  async function handlePasswordReset() {
    try {
      await passwordReset.mutateAsync({
        email: data?.account?.email,
        redirectTo: `${window.location.origin}${ROUTES.auth.login}`,
      });
      showToast({
        message: `Password reset instructions were sent to ${data?.account?.email}.`,
        title: 'Password reset sent',
        type: 'success',
      });
    } catch (resetError) {
      showToast({
        message: resetError?.message || 'Unable to send password reset email.',
        title: 'Password reset failed',
        type: 'error',
      });
    }
  }

  async function handleLogout() {
    try {
      await signOut();
    } catch (logoutError) {
      showToast({
        message: logoutError?.message || 'Unable to sign out right now.',
        title: 'Logout failed',
        type: 'error',
      });
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="h-72 animate-pulse rounded-lg border border-white/70 bg-white/75" />
        <section className="grid gap-6 xl:grid-cols-2">
          <div className="h-96 animate-pulse rounded-lg border border-white/70 bg-white/75" />
          <div className="h-96 animate-pulse rounded-lg border border-white/70 bg-white/75" />
        </section>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-4xl">
        <Alert
          message={error?.message || 'Supabase returned an unexpected error while loading settings.'}
          title="Settings unavailable"
          type="error"
        />
        <button
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#071832] px-5 py-2.5 text-sm font-black text-white transition hover:bg-[#0b2d63]"
          onClick={() => refetch()}
          type="button"
        >
          Retry
        </button>
      </div>
    );
  }

  const enabledCount = Object.values(settings).filter((value) => value === true).length;
  const candidateAccess = profileData?.candidateAccess;
  const candidateApplication = profileData?.candidateAccess?.application;

  return (
    <form ref={rootRef} className="mx-auto max-w-7xl space-y-6" onSubmit={handleSubmit(onSubmit)}>
      <section className="settings-page-reveal overflow-hidden rounded-lg border border-[#0b2d63]/12 bg-[#071832] text-white shadow-[0_30px_100px_rgba(8,29,63,0.24)]">
        <div className="grid lg:grid-cols-[1.35fr_0.75fr]">
          <div className="relative p-6 sm:p-8 lg:p-10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(56,189,248,0.22),transparent_30%),linear-gradient(135deg,rgba(255,255,255,0.11),transparent_38%)]" />
            <div className="relative">
              <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-blue-100">
                Student settings
              </span>
              <h1 className="mt-5 max-w-3xl text-3xl font-black leading-tight tracking-normal sm:text-5xl">
                Configure your student voting workspace.
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-blue-50/78 sm:text-base">
                Manage notification preferences, account security, candidate access, privacy, and
                dashboard behavior from your Supabase profile metadata.
              </p>
            </div>
          </div>

          <motion.div
            animate={reduceMotion ? undefined : { backgroundPosition: ['0% 0%', '100% 100%'] }}
            className="border-t border-white/10 bg-white/[0.07] p-6 backdrop-blur-2xl sm:p-8 lg:border-l lg:border-t-0"
            transition={{ duration: 11, repeat: Infinity, repeatType: 'mirror', ease: 'linear' }}
            style={{
              backgroundImage:
                'linear-gradient(135deg, rgba(255,255,255,0.13), rgba(255,255,255,0.04), rgba(14,165,233,0.12))',
              backgroundSize: '180% 180%',
            }}
          >
            <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-100/72">
              Preference status
            </p>
            <h2 className="mt-3 text-2xl font-black leading-tight">{enabledCount} enabled</h2>
            <p className="mt-4 text-sm leading-6 text-blue-50/72">
              Stored in your own profile metadata and scoped by Supabase RLS.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <Panel className="p-5 sm:p-6">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
            Notifications
          </p>
          <div className="mt-5 grid gap-3">
            <SettingsToggle
              description="Receive reminders when voting windows are close to opening or closing."
              label="Election reminders"
              name="electionReminders"
              setValue={setValue}
              value={settings.electionReminders}
            />
            <SettingsToggle
              description="Notify me when official results are published after review."
              label="Result publication alerts"
              name="resultAlerts"
              setValue={setValue}
              value={settings.resultAlerts}
            />
            <SettingsToggle
              description="Show updates when candidate applications or campaign records change."
              label="Candidate updates"
              name="candidateUpdates"
              setValue={setValue}
              value={settings.candidateUpdates}
            />
            <SettingsToggle
              description="Send email alerts where configured by the system email provider."
              label="Email alerts"
              name="emailNotifications"
              setValue={setValue}
              value={settings.emailNotifications}
            />
          </div>
        </Panel>

        <Panel className="p-5 sm:p-6">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
            Experience and privacy
          </p>
          <div className="mt-5 grid gap-3">
            <SettingsToggle
              description="Use denser dashboard sections for smaller screens and repeated checks."
              label="Compact dashboard"
              name="compactDashboard"
              setValue={setValue}
              value={settings.compactDashboard}
            />
            <SettingsToggle
              description="Prefer fewer animated transitions in student screens."
              label="Reduce motion"
              name="reduceMotion"
              setValue={setValue}
              value={settings.reduceMotion}
            />
            <SettingsToggle
              description="Limit public profile visibility to verified election contexts."
              label="Private profile"
              name="privateProfile"
              setValue={setValue}
              value={settings.privateProfile}
            />
            <SettingsToggle
              description="Alert me when a new device starts a voting session."
              label="Session alerts"
              name="sessionAlerts"
              setValue={setValue}
              value={settings.sessionAlerts}
            />
            <SelectPreference
              label="Dashboard display"
              name="dashboardDisplay"
              options={[
                { label: 'Standard', value: 'standard' },
                { label: 'Compact', value: 'compact' },
                { label: 'Comfortable', value: 'comfortable' },
              ]}
              register={register}
            />
            <SelectPreference
              label="Profile visibility"
              name="profileVisibility"
              options={[
                { label: 'Verified election contexts', value: 'verified_contexts' },
                { label: 'Private', value: 'private' },
                { label: 'Candidate public profile', value: 'candidate_public' },
              ]}
              register={register}
            />
            <SelectPreference
              label="Theme preference"
              name="themePreference"
              options={[
                { label: 'System', value: 'system' },
                { label: 'Light', value: 'light' },
                { label: 'Dark', value: 'dark' },
              ]}
              register={register}
            />
          </div>
        </Panel>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Panel className="p-5 sm:p-6">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
            Account security
          </p>
          <div className="mt-5 divide-y divide-slate-200">
            {[
              ['Email', data?.account?.email],
              ['Account status', data?.account?.isActive ? 'Active' : 'Inactive'],
              ['Last seen', data?.account?.lastSeenLabel],
            ].map(([label, value]) => (
              <div className="flex justify-between gap-5 py-3 first:pt-0 last:pb-0" key={label}>
                <span className="text-sm font-semibold text-slate-500">{label}</span>
                <span className="max-w-[58%] text-right text-sm font-black text-slate-800">{value || 'Not recorded'}</span>
              </div>
            ))}
          </div>
          <button
            className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-black text-slate-700 transition hover:-translate-y-0.5 hover:border-blue-200 hover:text-[#0b2d63] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
            disabled={passwordReset.isPending}
            onClick={handlePasswordReset}
            type="button"
          >
            {passwordReset.isPending ? 'Sending...' : 'Send Password Reset Email'}
          </button>
          <button
            className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-red-200 bg-red-50 px-5 py-2.5 text-sm font-black text-red-700 transition hover:-translate-y-0.5 hover:bg-red-100"
            onClick={handleLogout}
            type="button"
          >
            Log Out
          </button>
        </Panel>

        <Panel className="p-5 sm:p-6">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
            Candidate access
          </p>
          <h2 className="mt-2 text-2xl font-black text-slate-950">
            {candidateAccess?.hasCandidateAccess ? 'Open Candidate Dashboard' : candidateApplication?.statusLabel || 'No active application'}
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-500">
            Candidate dashboard access appears after candidate approval or an active candidate role.
          </p>
          <Link
            className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-[#071832] px-5 py-2.5 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-[#0b2d63]"
            to={candidateAccess?.actionRoute || ROUTES.student.applyCandidate}
          >
            {candidateAccess?.actionLabel || 'Apply as Candidate'}
          </Link>
        </Panel>
      </section>

      <Panel className="p-5 sm:p-6">
        <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
          System settings
        </p>
        {data?.publicSystemSettings?.length ? (
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {data.publicSystemSettings.map((setting) => (
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3" key={setting.key}>
                <p className="text-xs font-black uppercase tracking-[0.12em] text-slate-400">
                  {setting.key}
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-600">
                  {setting.description || 'Public system preference'}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm leading-6 text-slate-500">
            No public system settings are available for student display.
          </p>
        )}
      </Panel>

      <section className="settings-page-reveal sticky bottom-4 rounded-lg border border-slate-200 bg-white/92 p-4 shadow-[0_20px_70px_rgba(15,23,42,0.12)] backdrop-blur-xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-semibold text-slate-500">
            {isDirty ? 'You have unsaved student preferences.' : 'Your preferences are synced with Supabase metadata.'}
          </p>
          <button
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#071832] px-5 py-2.5 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-[#0b2d63] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
            disabled={isSubmitting || updateSettings.isPending || !isDirty}
            type="submit"
          >
            {isSubmitting || updateSettings.isPending ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </section>
    </form>
  );
}
