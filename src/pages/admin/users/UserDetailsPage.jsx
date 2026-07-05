import { useLayoutEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import gsap from 'gsap';
import { AlertCircle, ArrowLeft, UserRound } from 'lucide-react';
import UserActionModal from '@/components/admin/modals/users/UserActionModal';
import VerificationModal from '@/components/admin/modals/users/VerificationModal';
import UserRoleBadge from '@/components/admin/users/UserRoleBadge';
import UserStatusBadge from '@/components/admin/users/UserStatusBadge';
import { EmptyState, PageHeader, SectionCard, SkeletonLoader } from '@/components/admin/ui';
import { useToast } from '@/components/ui/Toast.jsx';
import { useAdminUserDetails } from '@/hooks/queries/useAdminUserDetails.js';
import { useVerifyStudent } from '@/hooks/mutations/useVerifyStudent.js';
import { useRejectStudentVerification } from '@/hooks/mutations/useRejectStudentVerification.js';
import { useSuspendUser } from '@/hooks/mutations/useSuspendUser.js';
import { useReactivateUser } from '@/hooks/mutations/useReactivateUser.js';

function InfoBlock({ label, value }) {
  const displayValue = value === 0 || value ? value : 'Not available';

  return (
    <div className="rounded-lg bg-slate-50 p-4">
      <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-400">{label}</p>
      <p className="mt-2 text-sm font-black text-slate-800">{displayValue}</p>
    </div>
  );
}

function formatDate(value) {
  if (!value) {
    return 'Not available';
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Not available' : date.toLocaleString();
}

export default function UserDetailsPage() {
  const { userId } = useParams();
  const rootRef = useRef(null);
  const { showToast } = useToast();
  const [action, setAction] = useState(null);
  const [isRejecting, setIsRejecting] = useState(false);
  const { data, error, isLoading } = useAdminUserDetails(userId);
  const verifyStudent = useVerifyStudent();
  const rejectStudentVerification = useRejectStudentVerification();
  const suspendUser = useSuspendUser();
  const reactivateUser = useReactivateUser();
  const user = data?.user;

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      gsap.fromTo('.user-detail-reveal', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.38, ease: 'power2.out', stagger: 0.06 });
    }, rootRef);
    return () => context.revert();
  }, [user?.id]);

  async function confirmAction() {
    if (!user) {
      return;
    }

    try {
      let updated;
      if (action === 'verify') {
        updated = await verifyStudent.mutateAsync(user.id);
      } else if (action === 'suspend') {
        updated = await suspendUser.mutateAsync(user.id);
      } else if (action === 'reactivate') {
        updated = await reactivateUser.mutateAsync(user.id);
      } else {
        showToast({
          message: `${action?.replace('-', ' ') || 'Role action'} is a safe placeholder for now.`,
          title: 'Role management placeholder',
          type: 'success',
        });
        setAction(null);
        return;
      }

      showToast({
        message: `${updated?.user?.fullName || user.fullName} was updated in Supabase.`,
        title: 'User updated',
        type: 'success',
      });
      setAction(null);
    } catch (actionError) {
      showToast({
        message: actionError?.message || 'Unable to update this user.',
        title: 'User action failed',
        type: 'error',
      });
    }
  }

  async function rejectVerification(reason) {
    if (!user) {
      return;
    }

    try {
      await rejectStudentVerification.mutateAsync({ targetUserId: user.id, reason });
      showToast({
        message: `${user.fullName} verification was rejected.`,
        title: 'Verification rejected',
        type: 'success',
      });
      setIsRejecting(false);
    } catch (actionError) {
      showToast({
        message: actionError?.message || 'Unable to reject this verification.',
        title: 'Verification action failed',
        type: 'error',
      });
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-7">
        <SkeletonLoader variant="card" />
        <SkeletonLoader variant="card" className="min-h-96" />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon={AlertCircle}
        title="Unable to load user"
        description={error.message || 'Supabase could not return this user record.'}
      />
    );
  }

  if (!user) {
    return (
      <div className="space-y-6">
        <Link className="inline-flex items-center gap-2 text-sm font-black text-slate-500" to="/admin/users">
          <ArrowLeft className="h-4 w-4" />
          Back to Users
        </Link>
        <EmptyState icon={UserRound} title="User not found" description="This user does not exist or your admin account cannot access it." />
      </div>
    );
  }

  return (
    <div className="space-y-7" ref={rootRef}>
      <Link className="user-detail-reveal inline-flex items-center gap-2 text-sm font-black text-slate-500 transition hover:text-[#0b2d63]" to="/admin/users">
        <ArrowLeft className="h-4 w-4" />
        Back to Users
      </Link>

      <div className="user-detail-reveal">
        <PageHeader
          eyebrow="User Administration"
          title={user.fullName}
          description="Complete account profile, role state, verification context, and administrative controls."
          meta={
            <div className="mt-4 flex flex-wrap gap-2">
              {user.roles.map((role) => <UserRoleBadge key={role} role={role} />)}
              <UserStatusBadge status={user.verificationStatus} />
              <UserStatusBadge status={user.accountStatus} />
            </div>
          }
        />
      </div>

      <section className="user-detail-reveal relative overflow-hidden rounded-lg border border-white/70 bg-[#06152d] text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)]">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:52px_52px] opacity-40" />
        <div className="relative grid gap-5 p-6 sm:p-7 md:grid-cols-3">
          <InfoBlock label="Email" value={user.email} />
          <InfoBlock label="Student number" value={user.matricNumber || 'Administrative account'} />
          <InfoBlock label="Last active" value={formatDate(user.lastActive)} />
        </div>
      </section>

      <div className="user-detail-reveal grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <SectionCard className="rounded-lg" title="Profile information" description="Core identity fields and student context.">
            <div className="grid gap-4 md:grid-cols-2">
              <InfoBlock label="Faculty" value={user.faculty} />
              <InfoBlock label="Department" value={user.department} />
              <InfoBlock label="Level" value={user.level ? `${user.level} Level` : user.adminTitle} />
              <InfoBlock label="Created date" value={formatDate(user.createdAt)} />
              <InfoBlock label="Verification note" value={user.verificationNote || 'No note recorded'} />
              <InfoBlock label="Roles count" value={data.statistics?.rolesCount} />
            </div>
          </SectionCard>

          <SectionCard className="rounded-lg" title="Participation and application history" description="Supabase-backed voting and candidate activity.">
            <div className="grid gap-4 md:grid-cols-2">
              <InfoBlock label="Voting participation" value={user.votingParticipation} />
              <InfoBlock label="Votes cast" value={data.statistics?.votesCast} />
              <InfoBlock label="Elections participated" value={data.statistics?.electionsParticipated} />
              <InfoBlock label="Candidate applications" value={data.statistics?.candidateApplicationsCount} />
              <div className="rounded-lg bg-slate-50 p-4 md:col-span-2">
                <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-400">Candidate application history</p>
                <div className="mt-3 space-y-2">
                  {(user.applicationHistory.length ? user.applicationHistory : ['No candidate application history']).map((item) => (
                    <p className="text-sm font-bold text-slate-700" key={item}>{item}</p>
                  ))}
                </div>
              </div>
            </div>
          </SectionCard>

          {user.roles.includes('Admin') ? (
            <SectionCard className="rounded-lg" title="Admin profile" description="Privileged account context.">
              <div className="grid gap-4 md:grid-cols-2">
                <InfoBlock label="Admin title" value={user.adminTitle} />
                <InfoBlock label="Permissions" value={Object.keys(user.permissions || {}).length ? `${Object.keys(user.permissions || {}).length} permission groups` : 'Permissions placeholder'} />
              </div>
            </SectionCard>
          ) : null}

          <SectionCard className="rounded-lg" title="Account activity timeline" description="Recent account and admin activity where accessible.">
            <div className="space-y-3">
              {(data.auditActivity?.length ? data.auditActivity.map((item) => `${item.action} / ${formatDate(item.createdAt)}`) : user.activity).map((item) => (
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-sm font-bold text-slate-700" key={item}>{item}</div>
              ))}
            </div>
          </SectionCard>
        </div>

        <SectionCard className="rounded-lg" title="Admin actions" description="Account controls and safe role placeholders.">
          <div className="grid gap-3">
            {[
              ['verify', 'Verify student'],
              ['reject', 'Reject student'],
              [user.accountStatus === 'Suspended' ? 'reactivate' : 'suspend', user.accountStatus === 'Suspended' ? 'Reactivate account' : 'Suspend account'],
              ['assign-role', 'Assign role'],
              ['remove-role', 'Remove role'],
              ['reset-password', 'Reset password'],
            ].map(([value, label]) => (
              <button
                className={`min-h-11 rounded-lg px-4 text-sm font-black transition ${
                  value === 'reject'
                    ? 'bg-red-50 text-red-700 hover:bg-red-100'
                    : 'bg-[#0b2d63] text-white shadow-lg shadow-blue-950/15 hover:bg-[#08204b]'
                }`}
                key={value}
                onClick={() => (value === 'reject' ? setIsRejecting(true) : setAction(value))}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>
        </SectionCard>
      </div>

      <UserActionModal action={action} isOpen={Boolean(action)} onClose={() => setAction(null)} onConfirm={confirmAction} user={user} />
      <VerificationModal
        isOpen={isRejecting}
        onClose={() => setIsRejecting(false)}
        onReject={rejectVerification}
        user={user}
      />
    </div>
  );
}
