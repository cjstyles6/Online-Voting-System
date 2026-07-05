import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { AlertCircle } from 'lucide-react';
import { EmptyState, PageHeader, SectionCard, SkeletonLoader } from '@/components/admin/ui';
import UserStatsCards from '@/components/admin/users/UserStatsCards';
import UserRoleBadge from '@/components/admin/users/UserRoleBadge';
import UserStatusBadge from '@/components/admin/users/UserStatusBadge';
import { useAdminUsers } from '@/hooks/queries/useAdminUsers.js';
import { ROUTES } from '@/constants/routes';

const panels = [
  { title: 'Students', description: 'Verify student records and manage account eligibility.', to: ROUTES.admin.userStudents },
  { title: 'Candidate users', description: 'Review students with candidate roles and linked applications.', to: ROUTES.admin.userCandidates },
  { title: 'Admins', description: 'Inspect privileged accounts, titles, and permissions placeholders.', to: ROUTES.admin.userAdmins },
];

export default function UserManagementOverviewPage() {
  const rootRef = useRef(null);
  const { data, error, isLoading } = useAdminUsers();
  const users = data?.users || [];
  const recentUsers = users.slice(0, 5);

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      gsap.fromTo(
        '.users-overview-reveal',
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: 0.38, ease: 'power2.out', stagger: 0.06 },
      );
    }, rootRef);

    return () => context.revert();
  }, []);

  return (
    <div className="space-y-7" ref={rootRef}>
      <div className="users-overview-reveal">
        <PageHeader
          eyebrow="User Administration"
          title="User Management"
          description="Govern student eligibility, candidate roles, and privileged admin access from one protected workspace."
        />
      </div>

      <div className="users-overview-reveal">
        {isLoading ? <SkeletonLoader variant="table" /> : <UserStatsCards users={users} statistics={data?.statistics} />}
      </div>

      {error ? (
        <EmptyState
          icon={AlertCircle}
          title="Unable to load users"
          description={error.message || 'Supabase could not return user records.'}
        />
      ) : null}

      <section className="users-overview-reveal relative overflow-hidden rounded-lg border border-white/70 bg-[#06152d] text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)]">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:52px_52px] opacity-40" />
        <div className="relative grid gap-6 p-6 sm:p-7 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-100/70">Identity command center</p>
            <h2 className="mt-5 max-w-3xl text-2xl font-black tracking-tight sm:text-3xl">
              Keep voter access verified, candidate roles accountable, and admin privileges visible.
            </h2>
            <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-blue-50/76">
              Live Supabase records keep eligibility, candidate roles, and privileged access visible without leaving the admin shell.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            {panels.map((panel) => (
              <Link className="rounded-lg border border-white/10 bg-white/10 p-4 transition hover:bg-white/15" key={panel.title} to={panel.to}>
                <p className="text-sm font-black text-white">{panel.title}</p>
                <p className="mt-1 text-xs font-semibold leading-5 text-blue-50/70">{panel.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <SectionCard className="users-overview-reveal rounded-lg" title="Recent user activity" description="Latest users and their access state.">
        <div className="space-y-3">
          {recentUsers.map((user) => (
            <Link className="flex flex-col gap-3 rounded-lg bg-slate-50 p-4 transition hover:bg-blue-50/60 sm:flex-row sm:items-center sm:justify-between" key={user.id} to={ROUTES.admin.userDetails(user.id)}>
              <div>
                <p className="font-black text-slate-950">{user.fullName}</p>
                <p className="mt-1 text-sm font-semibold text-slate-500">{user.email}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {user.roles.map((role) => <UserRoleBadge key={role} role={role} />)}
                <UserStatusBadge status={user.accountStatus} />
              </div>
            </Link>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
