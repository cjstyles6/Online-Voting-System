import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import gsap from 'gsap';
import BrandingPreviewCard from '@/components/admin/settings/BrandingPreviewCard';
import SettingsInput from '@/components/admin/settings/SettingsInput';
import SettingsSaveBar from '@/components/admin/settings/SettingsSaveBar';
import SettingsSection from '@/components/admin/settings/SettingsSection';
import SettingsSelect from '@/components/admin/settings/SettingsSelect';
import SettingsToggle from '@/components/admin/settings/SettingsToggle';
import { EmptyState, PageHeader, SkeletonLoader, StatusBadge } from '@/components/admin/ui';
import { useUpdateAdminSettings } from '@/hooks/mutations/useUpdateAdminSettings.js';
import { useAdminSettings } from '@/hooks/queries/useAdminSettings.js';
import { adminSettingsService } from '@/services/supabase/adminSettingsService.js';

const settingsSchema = z.object({
  platformName: z.string().trim().min(3, 'Platform name is required.'),
  universityName: z.string().trim().min(3, 'University name is required.'),
  academicSession: z.string().trim().min(4, 'Academic session is required.'),
  supportEmail: z.string().email('Enter a valid support email.'),
  maintenanceMode: z.boolean(),
  defaultTimezone: z.string().min(1),
  allowMultipleActiveElections: z.boolean(),
  candidateApplicationPeriod: z.boolean(),
  autoCloseElection: z.boolean(),
  oneVotePerPosition: z.boolean(),
  requireVerifiedStudent: z.boolean(),
  allowVoteReview: z.boolean(),
  allowVoteChange: z.boolean(),
  autoGenerateResults: z.boolean(),
  requireResultApproval: z.boolean(),
  showTurnoutPercentage: z.boolean(),
  showCandidateVoteCounts: z.boolean(),
  sessionTimeout: z.string().trim().min(1, 'Session timeout is required.'),
  requireStrongPassword: z.boolean(),
  enableAuditLogging: z.boolean(),
  suspiciousActivityAlerts: z.boolean(),
  electionReminderNotification: z.boolean(),
  candidateApprovalNotification: z.boolean(),
  resultPublicationNotification: z.boolean(),
  emailNotificationPlaceholder: z.string(),
  primaryColor: z.string().trim().min(4, 'Primary color is required.'),
  universityLogoPlaceholder: z.string(),
  electionBannerPlaceholder: z.string(),
  themeMode: z.string(),
});

export default function AdminSettingsPage() {
  const rootRef = useRef(null);
  const [feedback, setFeedback] = useState(null);
  const { data, error, isError, isLoading, refetch } = useAdminSettings();
  const updateSettings = useUpdateAdminSettings();
  const timezoneOptions = data?.timezoneOptions || adminSettingsService.timezoneOptions;
  const themeModeOptions = data?.themeModeOptions || adminSettingsService.themeModeOptions;
  const {
    formState: { errors, isDirty, isSubmitting },
    handleSubmit,
    register,
    reset,
    watch,
  } = useForm({
    defaultValues: adminSettingsService.defaultSettings,
    resolver: zodResolver(settingsSchema),
  });

  const values = watch();

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      gsap.fromTo(
        '.settings-reveal',
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: 0.38, ease: 'power2.out', stagger: 0.06 },
      );
    }, rootRef);

    return () => context.revert();
  }, []);

  useEffect(() => {
    if (data?.settings) {
      reset(data.settings);
    }
  }, [data?.settings, reset]);

  async function onSubmit(data) {
    try {
      const saved = await updateSettings.mutateAsync(data);
      setFeedback('Settings saved to Supabase and audit log recorded.');
      reset(saved.settings);
    } catch (requestError) {
      setFeedback(requestError.message || 'Settings could not be saved.');
    }
  }

  function handleReset() {
    reset(data?.settings || adminSettingsService.defaultSettings);
    setFeedback(null);
  }

  if (isLoading) {
    return (
      <div className="space-y-7">
        <PageHeader
          eyebrow="System Configuration"
          title="Admin Settings"
          description="Loading platform settings from Supabase."
        />
        <SkeletonLoader variant="card" />
        <SkeletonLoader variant="card" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-7">
        <PageHeader
          eyebrow="System Configuration"
          title="Admin Settings"
          description="Configure platform identity, election defaults, voting rules, publication controls, security posture, notifications, and branding placeholders."
        />
        <EmptyState
          title="Could not load admin settings"
          description={error?.message || 'Supabase returned an error while loading admin settings.'}
          action={<button className="rounded-lg bg-[#0b2d63] px-4 py-2 text-sm font-black text-white" onClick={() => refetch()} type="button">Retry</button>}
        />
      </div>
    );
  }

  return (
    <form className="space-y-7" onSubmit={handleSubmit(onSubmit)} ref={rootRef}>
      <div className="settings-reveal">
        <PageHeader
          eyebrow="System Configuration"
          title="Admin Settings"
          description="Configure platform identity, election defaults, voting rules, publication controls, security posture, notifications, and branding placeholders."
          meta={
            <div className="mt-4 flex flex-wrap gap-2">
              <StatusBadge status="Supabase settings" showDot={false} />
              <StatusBadge status={values.maintenanceMode ? 'Maintenance on' : 'Operational'} />
            </div>
          }
        />
      </div>

      {feedback ? (
        <div className="settings-reveal rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800">
          {feedback}
        </div>
      ) : null}

      <section className="settings-reveal relative overflow-hidden rounded-lg border border-white/70 bg-[#06152d] text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)]">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:52px_52px] opacity-40" />
        <div className="relative grid gap-6 p-6 sm:p-7 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-100/70">Configuration center</p>
            <h2 className="mt-5 max-w-3xl text-2xl font-black tracking-tight sm:text-3xl">
              Keep every election workflow governed by clear defaults and controlled platform policies.
            </h2>
            <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-blue-50/76">
              These settings are saved in Supabase and audited whenever an administrator updates them.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-white/10 bg-white/10 p-4">
              <p className="text-xs font-black uppercase tracking-[0.14em] text-blue-100/70">Session</p>
              <p className="mt-3 text-2xl font-black">{values.academicSession}</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white p-4 text-[#0b2d63]">
              <p className="text-xs font-black uppercase tracking-[0.14em] text-[#0b2d63]/60">Audit</p>
              <p className="mt-3 text-2xl font-black">{values.enableAuditLogging ? 'On' : 'Off'}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="settings-reveal grid gap-6 xl:grid-cols-2">
        <SettingsSection title="Platform Settings" description="Institution identity and platform availability.">
          <SettingsInput error={errors.platformName} label="Platform name" name="platformName" register={register} />
          <SettingsInput error={errors.universityName} label="University name" name="universityName" register={register} />
          <SettingsInput error={errors.academicSession} label="Academic session" name="academicSession" register={register} />
          <SettingsInput error={errors.supportEmail} label="Support email" name="supportEmail" register={register} type="email" />
          <SettingsToggle description="Temporarily restrict platform access while maintenance is active." label="Maintenance mode" name="maintenanceMode" register={register} />
        </SettingsSection>

        <SettingsSection title="Election Settings" description="Defaults for election scheduling and lifecycle behavior.">
          <SettingsSelect error={errors.defaultTimezone} label="Default election timezone" name="defaultTimezone" options={timezoneOptions} register={register} />
          <SettingsToggle label="Allow multiple active elections" name="allowMultipleActiveElections" register={register} />
          <SettingsToggle label="Candidate application period" name="candidateApplicationPeriod" register={register} />
          <SettingsToggle label="Auto-close election" name="autoCloseElection" register={register} />
        </SettingsSection>

        <SettingsSection title="Voting Rules" description="Controls for ballot eligibility and vote submission behavior.">
          <SettingsToggle label="One vote per position" name="oneVotePerPosition" register={register} />
          <SettingsToggle label="Require verified student" name="requireVerifiedStudent" register={register} />
          <SettingsToggle label="Allow vote review before submit" name="allowVoteReview" register={register} />
          <SettingsToggle description="Defaults to off to preserve vote finality." label="Allow vote change" name="allowVoteChange" register={register} />
        </SettingsSection>

        <SettingsSection title="Result Settings" description="Publication and result visibility defaults.">
          <SettingsToggle label="Auto-generate results" name="autoGenerateResults" register={register} />
          <SettingsToggle label="Require admin approval before publishing" name="requireResultApproval" register={register} />
          <SettingsToggle label="Show turnout percentage" name="showTurnoutPercentage" register={register} />
          <SettingsToggle label="Show candidate vote counts" name="showCandidateVoteCounts" register={register} />
        </SettingsSection>

        <SettingsSection title="Security Settings" description="Session, password, audit, and risk alert controls.">
          <SettingsInput error={errors.sessionTimeout} label="Session timeout in minutes" name="sessionTimeout" register={register} type="number" />
          <SettingsToggle label="Require strong password" name="requireStrongPassword" register={register} />
          <SettingsToggle label="Enable audit logging" name="enableAuditLogging" register={register} />
          <SettingsToggle label="Suspicious activity alerts" name="suspiciousActivityAlerts" register={register} />
        </SettingsSection>

        <SettingsSection title="Notification Settings" description="Notification preferences for election, candidate, and result workflows.">
          <SettingsToggle label="Election reminder notification" name="electionReminderNotification" register={register} />
          <SettingsToggle label="Candidate approval notification" name="candidateApprovalNotification" register={register} />
          <SettingsToggle label="Result publication notification" name="resultPublicationNotification" register={register} />
          <SettingsInput error={errors.emailNotificationPlaceholder} label="Email notification placeholder" name="emailNotificationPlaceholder" register={register} />
        </SettingsSection>
      </div>

      <div className="settings-reveal grid gap-6 xl:grid-cols-[1fr_24rem]">
        <SettingsSection title="Branding Settings" description="University visual identity placeholders.">
          <SettingsInput error={errors.primaryColor} label="Primary color preview" name="primaryColor" register={register} type="color" />
          <SettingsInput error={errors.universityLogoPlaceholder} label="University logo upload placeholder" name="universityLogoPlaceholder" register={register} />
          <SettingsInput error={errors.electionBannerPlaceholder} label="Election banner placeholder" name="electionBannerPlaceholder" register={register} />
          <SettingsSelect error={errors.themeMode} label="Theme mode placeholder" name="themeMode" options={themeModeOptions} register={register} />
        </SettingsSection>

        <BrandingPreviewCard
          platformName={values.platformName}
          primaryColor={values.primaryColor}
          universityName={values.universityName}
        />
      </div>

      <SettingsSaveBar hasChanges={isDirty} isSubmitting={isSubmitting} onReset={handleReset} />
    </form>
  );
}
