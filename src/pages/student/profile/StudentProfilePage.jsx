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
import { useUpdateStudentProfile } from '@/hooks/mutations/useUpdateStudentProfile.js';
import { useStudentProfile } from '@/hooks/queries/useStudentProfile.js';

const profileSchema = z.object({
  avatarPath: z.string().trim().optional(),
  firstName: z.string().trim().min(1, 'First name is required').max(80, 'Keep first name under 80 characters'),
  lastName: z.string().trim().min(1, 'Last name is required').max(80, 'Keep last name under 80 characters'),
  phone: z.string().trim().max(30, 'Phone number is too long').optional(),
  preferredName: z.string().trim().max(80, 'Preferred name is too long').optional(),
});

function Panel({ children, className = '' }) {
  return (
    <article
      className={`profile-page-reveal rounded-lg border border-white/70 bg-white/88 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl ${className}`}
    >
      {children}
    </article>
  );
}

function Field({ error, label, name, placeholder, register }) {
  return (
    <div>
      <label className="text-sm font-black text-slate-800" htmlFor={`profile-${name}`}>
        {label}
      </label>
      <input
        className={`mt-2 min-h-11 w-full rounded-lg border bg-white px-4 text-sm font-semibold text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-700 focus:ring-4 focus:ring-blue-700/10 ${
          error ? 'border-red-300 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200'
        }`}
        id={`profile-${name}`}
        placeholder={placeholder}
        type="text"
        {...register(name)}
      />
      {error ? <p className="mt-1.5 text-xs font-bold text-red-600">{error.message}</p> : null}
    </div>
  );
}

function DetailRows({ rows }) {
  return (
    <div className="mt-5 divide-y divide-slate-200">
      {rows.map(([label, value]) => (
        <div className="flex justify-between gap-5 py-3 first:pt-0 last:pb-0" key={label}>
          <span className="text-sm font-semibold text-slate-500">{label}</span>
          <span className="max-w-[58%] text-right text-sm font-black text-slate-800">{value || 'Pending'}</span>
        </div>
      ))}
    </div>
  );
}

export function StudentProfilePage() {
  const rootRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const { showToast } = useToast();
  const { data, error, isError, isLoading, refetch } = useStudentProfile();
  const updateProfile = useUpdateStudentProfile();
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    reset,
  } = useForm({
    defaultValues: {
      avatarPath: '',
      firstName: '',
      lastName: '',
      phone: '',
      preferredName: '',
    },
    resolver: zodResolver(profileSchema),
  });

  useEffect(() => {
    if (!data?.editableProfile) {
      return;
    }

    reset({
      avatarPath: data.editableProfile.avatarPath || '',
      firstName: data.editableProfile.firstName || '',
      lastName: data.editableProfile.lastName || '',
      phone: data.editableProfile.phone || '',
      preferredName: data.editableProfile.metadata?.preferredName || '',
    });
  }, [data?.editableProfile, reset]);

  useEffect(() => {
    if (reduceMotion || !rootRef.current) {
      return undefined;
    }

    const context = gsap.context(() => {
      gsap.fromTo(
        '.profile-page-reveal',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.68, ease: 'power3.out', stagger: 0.045 },
      );
    }, rootRef);

    return () => context.revert();
  }, [data, reduceMotion]);

  async function onSubmit(values) {
    try {
      await updateProfile.mutateAsync({
        avatarPath: values.avatarPath,
        firstName: values.firstName,
        lastName: values.lastName,
        metadata: { preferredName: values.preferredName },
        phone: values.phone,
      });
      showToast({
        message: 'Your safe profile fields were updated in Supabase.',
        title: 'Profile updated',
        type: 'success',
      });
    } catch (submitError) {
      showToast({
        message: submitError?.message || 'Unable to update your profile.',
        title: 'Profile update failed',
        type: 'error',
      });
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="h-96 animate-pulse rounded-lg border border-white/70 bg-white/75" />
        <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <div className="h-80 animate-pulse rounded-lg border border-white/70 bg-white/75" />
          <div className="h-80 animate-pulse rounded-lg border border-white/70 bg-white/75" />
        </section>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-4xl">
        <Alert
          message={error?.message || 'Supabase returned an unexpected error while loading your profile.'}
          title="Profile unavailable"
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

  const { activity, candidateAccess, profile, statistics, verification } = data;
  const verificationCopy =
    verification?.status === 'verified'
      ? `Verified on ${verification.verifiedLabel}`
      : verification?.status === 'rejected'
        ? verification.rejectionReason || 'Verification was rejected. Resubmission support can be connected later.'
        : 'Verification is pending administrative review.';

  return (
    <div ref={rootRef} className="mx-auto max-w-7xl space-y-6">
      <section className="profile-page-reveal overflow-hidden rounded-lg border border-[#0b2d63]/12 bg-[#071832] text-white shadow-[0_30px_100px_rgba(8,29,63,0.24)]">
        <div className="grid lg:grid-cols-[1.35fr_0.75fr]">
          <div className="relative p-6 sm:p-8 lg:p-10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(56,189,248,0.22),transparent_30%),linear-gradient(135deg,rgba(255,255,255,0.11),transparent_38%)]" />
            <div className="relative">
              <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-blue-100">
                Student profile
              </span>
              <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-end">
                {profile.avatarUrl ? (
                  <motion.img
                    alt=""
                    animate={reduceMotion ? undefined : { y: [0, -6, 0] }}
                    className="h-28 w-28 shrink-0 rounded-lg object-cover shadow-2xl shadow-blue-950/30"
                    src={profile.avatarUrl}
                    transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                  />
                ) : (
                  <motion.span
                    animate={reduceMotion ? undefined : { y: [0, -6, 0] }}
                    className="flex h-28 w-28 shrink-0 items-center justify-center rounded-lg bg-white text-4xl font-black text-[#071832] shadow-2xl shadow-blue-950/30"
                    transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    {profile.avatarInitials}
                  </motion.span>
                )}
                <div>
                  <p className="text-sm font-black uppercase tracking-[0.16em] text-cyan-100/70">
                    {profile.verificationStatus} voter
                  </p>
                  <h1 className="mt-3 max-w-3xl text-3xl font-black leading-tight tracking-normal sm:text-5xl">
                    {profile.fullName}
                  </h1>
                  <p className="mt-4 max-w-3xl text-sm leading-7 text-blue-50/78 sm:text-base">
                    {verification?.department || 'Department pending'}, {verification?.level || 'Level pending'}
                  </p>
                </div>
              </div>

              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                <div className="border-t border-white/14 pt-4">
                  <p className="text-2xl font-black">{statistics.totalVotesCast}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-100/65">
                    Votes Cast
                  </p>
                </div>
                <div className="border-t border-white/14 pt-4">
                  <p className="text-2xl font-black">{statistics.participatedElections}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-100/65">
                    Elections
                  </p>
                </div>
                <div className="border-t border-white/14 pt-4">
                  <p className="text-2xl font-black">{statistics.activeElectionsAvailable}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-100/65">
                    Active
                  </p>
                </div>
              </div>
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
              Verification record
            </p>
            <h2 className="mt-3 text-2xl font-black leading-tight">
              {verification ? verification.statusLabel : 'Not submitted'}
            </h2>
            <p className="mt-4 text-sm leading-6 text-blue-50/72">{verificationCopy}</p>
            <div className="mt-7">
              <div className="flex items-center justify-between text-xs font-black uppercase tracking-[0.12em] text-blue-100/68">
                <span>Profile readiness</span>
                <span>{statistics.profileCompletion}%</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/12">
                <motion.div
                  animate={{ width: `${statistics.profileCompletion}%` }}
                  className="h-full rounded-full bg-cyan-200"
                  initial={{ width: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.8, ease: 'easeOut' }}
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Panel className="p-5 sm:p-6">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
            Academic information
          </p>
          <DetailRows
            rows={[
              ['First name', profile.firstName],
              ['Last name', profile.lastName],
              ['Email', profile.email],
              ['Phone', profile.phone || 'Not provided'],
              ['Matric number', verification?.studentNumber],
              ['Faculty', verification?.faculty],
              ['Department', verification?.department],
              ['Level', verification?.level],
              ['Academic session', verification?.academicSession],
              ['Verification', profile.verificationStatus],
              ['Account status', profile.accountStatus],
              ['Roles', profile.roles.length ? profile.roles.join(', ') : 'student'],
              ['Created', profile.createdLabel],
              ['Last seen', profile.lastSeenLabel],
            ]}
          />
        </Panel>

        <Panel className="p-5 sm:p-6">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
            Edit safe profile fields
          </p>
          <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit(onSubmit)}>
            <Field error={errors.firstName} label="First name" name="firstName" register={register} />
            <Field error={errors.lastName} label="Last name" name="lastName" register={register} />
            <Field error={errors.phone} label="Phone" name="phone" placeholder="+234..." register={register} />
            <Field
              error={errors.avatarPath}
              label="Avatar path"
              name="avatarPath"
              placeholder="Storage path or URL"
              register={register}
            />
            <div className="sm:col-span-2">
              <Field
                error={errors.preferredName}
                label="Preferred name"
                name="preferredName"
                placeholder="Optional display preference"
                register={register}
              />
            </div>
            <div className="sm:col-span-2">
              <Alert
                message="Email, roles, verification status, matric number, department, level, and academic session are admin-controlled."
                type="info"
              />
            </div>
            <button
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#071832] px-5 py-2.5 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-[#0b2d63] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 sm:col-span-2"
              disabled={isSubmitting || updateProfile.isPending}
              type="submit"
            >
              {isSubmitting || updateProfile.isPending ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </Panel>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Panel className="p-5 sm:p-6">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
            Verification details
          </p>
          {verification ? (
            <DetailRows
              rows={[
                ['Student number', verification.studentNumber],
                ['Faculty', verification.faculty],
                ['Department', verification.department],
                ['Level', verification.level],
                ['Academic session', verification.academicSession],
                ['Status', verification.statusLabel],
                ['Verified date', verification.verifiedAt ? verification.verifiedLabel : 'Not verified yet'],
                ['Rejection reason', verification.rejectionReason || 'None'],
              ]}
            />
          ) : (
            <p className="mt-5 text-sm leading-6 text-slate-500">
              No verification record is available yet.
            </p>
          )}
          {verification?.status === 'rejected' ? (
            <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-4 text-sm font-semibold text-amber-800">
              Contact the election office to review your rejected verification record.
            </div>
          ) : null}
        </Panel>

        <Panel className="p-5 sm:p-6">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
            Candidate access
          </p>
          <h2 className="mt-2 text-2xl font-black text-slate-950">
            {candidateAccess.hasCandidateAccess ? 'Candidate dashboard unlocked' : statistics.candidateApplicationStatus}
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-500">
            Approved candidate access is based on your role or approved candidate record.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
              <p className="text-xs font-black uppercase tracking-[0.12em] text-slate-400">Application</p>
              <p className="mt-2 text-sm font-black text-slate-950">{statistics.candidateApplicationStatus}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
              <p className="text-xs font-black uppercase tracking-[0.12em] text-slate-400">Candidate status</p>
              <p className="mt-2 text-sm font-black text-slate-950">{statistics.approvedCandidateStatus}</p>
            </div>
          </div>
          <Link
            className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-[#071832] px-5 py-2.5 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-[#0b2d63]"
            to={candidateAccess.actionRoute}
          >
            {candidateAccess.actionLabel}
          </Link>
        </Panel>
      </section>

      <Panel className="p-5 sm:p-6">
        <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
          Account activity
        </p>
        <h2 className="mt-2 text-2xl font-black text-slate-950">Recent profile timeline</h2>
        <div className="mt-6 divide-y divide-slate-200/75">
          {activity.length ? (
            activity.map((item) => (
              <div className="flex gap-4 py-4 first:pt-0 last:pb-0" key={item.id}>
                <span className="mt-2 h-2 w-2 rounded-full bg-[#0b2d63]" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-black text-slate-950">{item.title}</p>
                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-400">
                      {item.time}
                    </p>
                  </div>
                  <p className="mt-1 text-sm leading-6 text-slate-500">{item.description}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm leading-6 text-slate-500">No account activity is available yet.</p>
          )}
        </div>
      </Panel>
    </div>
  );
}
