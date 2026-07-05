import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { AlertCircle, LayoutGrid, List, Plus, Search } from 'lucide-react';
import UserCard from '@/components/admin/users/UserCard';
import UserProfileDrawer from '@/components/admin/users/UserProfileDrawer';
import UserStatsCards from '@/components/admin/users/UserStatsCards';
import UserActionModal from '@/components/admin/modals/users/UserActionModal';
import VerificationModal from '@/components/admin/modals/users/VerificationModal';
import UsersTable from '@/components/admin/tables/users/UsersTable';
import { EmptyState, PageHeader, SectionCard, SkeletonLoader, StatusBadge } from '@/components/admin/ui';
import { useToast } from '@/components/ui/Toast.jsx';
import { useAdminUsers } from '@/hooks/queries/useAdminUsers.js';
import { useVerifyStudent } from '@/hooks/mutations/useVerifyStudent.js';
import { useRejectStudentVerification } from '@/hooks/mutations/useRejectStudentVerification.js';
import { useSuspendUser } from '@/hooks/mutations/useSuspendUser.js';
import { useReactivateUser } from '@/hooks/mutations/useReactivateUser.js';

const allFilter = 'All';
const verificationStatuses = ['Verified', 'Pending', 'Rejected', 'Suspended'];
const accountStatuses = ['Active', 'Suspended'];

const pageCopy = {
  students: {
    title: 'Students Management',
    description: 'Verify student records, monitor account status, and protect voter eligibility.',
    role: 'Student',
  },
  candidates: {
    title: 'Candidate Users',
    description: 'Review users with candidate roles, linked profiles, contested elections, and approval status.',
    role: 'Candidate',
  },
  admins: {
    title: 'Admin Users',
    description: 'Inspect privileged accounts, permission placeholders, and administrative access state.',
    role: 'Admin',
  },
};

export default function UsersDirectoryPage({ type = 'students' }) {
  const rootRef = useRef(null);
  const copy = pageCopy[type];
  const { showToast } = useToast();
  const [query, setQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState(allFilter);
  const [levelFilter, setLevelFilter] = useState(allFilter);
  const [verificationFilter, setVerificationFilter] = useState(allFilter);
  const [accountFilter, setAccountFilter] = useState(allFilter);
  const [viewMode, setViewMode] = useState('table');
  const [drawerUser, setDrawerUser] = useState(null);
  const [actionState, setActionState] = useState({ action: null, user: null });
  const [verificationUser, setVerificationUser] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const verifyStudent = useVerifyStudent();
  const rejectStudentVerification = useRejectStudentVerification();
  const suspendUser = useSuspendUser();
  const reactivateUser = useReactivateUser();
  const { data, error, isFetching, isLoading } = useAdminUsers({
    account: accountFilter,
    department: departmentFilter,
    level: levelFilter,
    role: copy.role.toLowerCase(),
    search: query,
    verification: verificationFilter,
  });
  const scopedUsers = data?.users || [];
  const options = data?.filters || { departments: [], levels: [] };

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      gsap.fromTo(
        '.users-directory-reveal',
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: 0.38, ease: 'power2.out', stagger: 0.06 },
      );
    }, rootRef);

    return () => context.revert();
  }, []);

  function openAction(action, user) {
    if (action === 'reject') {
      setVerificationUser(user);
      return;
    }

    setActionState({ action, user });
  }

  async function confirmAction() {
    const { action, user } = actionState;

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
        const message = `${user.fullName}: ${action.replace('-', ' ')} is a safe placeholder for now.`;
        setFeedback(message);
        showToast({ message, title: 'Role management placeholder', type: 'success' });
        setActionState({ action: null, user: null });
        return;
      }

      const nextUser = updated?.user || user;
      const message = `${nextUser.fullName}: action completed.`;
      setDrawerUser((current) => (current?.id === nextUser.id ? nextUser : current));
      setFeedback(message);
      showToast({ message, title: 'User updated', type: 'success' });
      setActionState({ action: null, user: null });
    } catch (actionError) {
      showToast({
        message: actionError?.message || 'Unable to update this user.',
        title: 'User action failed',
        type: 'error',
      });
    }
  }

  async function rejectVerification(reason) {
    if (!verificationUser) {
      return;
    }

    try {
      const updated = await rejectStudentVerification.mutateAsync({ targetUserId: verificationUser.id, reason });
      const nextUser = updated?.user || verificationUser;
      const message = `${nextUser.fullName} verification was rejected.`;
      setDrawerUser((current) => (current?.id === nextUser.id ? nextUser : current));
      setFeedback(message);
      showToast({ message, title: 'Verification rejected', type: 'success' });
      setVerificationUser(null);
    } catch (actionError) {
      showToast({
        message: actionError?.message || 'Unable to reject this verification.',
        title: 'Verification action failed',
        type: 'error',
      });
    }
  }

  return (
    <div className="space-y-7" ref={rootRef}>
      <div className="users-directory-reveal">
        <PageHeader
          eyebrow="User Administration"
          title={copy.title}
          description={copy.description}
          action={type === 'admins' ? (
            <button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#0b2d63] px-4 py-2.5 text-sm font-black text-white shadow-lg shadow-blue-950/15 transition hover:bg-[#08204b]" type="button">
              <Plus className="h-4 w-4" />
              Add Admin
            </button>
          ) : null}
          meta={<div className="mt-4"><StatusBadge status={`${scopedUsers.length} visible`} showDot={false} /></div>}
        />
      </div>

      <div className="users-directory-reveal">
        <UserStatsCards users={scopedUsers} />
      </div>

      {error ? (
        <EmptyState
          icon={AlertCircle}
          title="Unable to load users"
          description={error.message || 'Supabase could not return user records.'}
        />
      ) : null}

      <AnimatePresence>
        {feedback ? (
          <motion.div animate={{ opacity: 1, y: 0 }} className="users-directory-reveal rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800" exit={{ opacity: 0, y: -8 }} initial={{ opacity: 0, y: -8 }}>
            <div className="flex items-center justify-between gap-4">
              <span>{feedback}</span>
              <button className="text-emerald-900/70 hover:text-emerald-950" onClick={() => setFeedback(null)} type="button">Dismiss</button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <SectionCard className="users-directory-reveal rounded-lg" contentClassName="p-0" title={`${copy.role} Directory`} description="Search, filter, and review account state.">
        <div className="border-b border-slate-100/80 p-4 sm:p-5">
          <div className="grid gap-3 xl:grid-cols-[1fr_auto] xl:items-center">
            <label className="flex min-h-12 items-center gap-3 rounded-lg border border-slate-200/80 bg-white px-4 text-slate-500 shadow-sm transition focus-within:border-blue-300 focus-within:ring-4 focus-within:ring-blue-700/10">
              <Search className="h-5 w-5 text-slate-400" />
              <input className="w-full bg-transparent text-sm font-semibold text-slate-800 outline-none placeholder:text-slate-400" onChange={(event) => setQuery(event.target.value)} placeholder="Search by name, email, matric number, or department" type="search" value={query} />
            </label>
            <div className="flex rounded-lg border border-slate-200/80 bg-white p-1 shadow-sm">
              {[
                { label: 'Table', value: 'table', icon: List },
                { label: 'Grid', value: 'grid', icon: LayoutGrid },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button className={`flex min-h-10 items-center gap-2 rounded-md px-3 text-sm font-black transition ${viewMode === item.value ? 'bg-[#0b2d63] text-white shadow-md shadow-blue-950/10' : 'text-slate-500 hover:bg-slate-50 hover:text-[#0b2d63]'}`} key={item.value} onClick={() => setViewMode(item.value)} type="button">
                    <Icon size={15} />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <select className="min-h-11 rounded-lg border border-slate-200/80 bg-white px-3 text-sm font-black text-slate-700 shadow-sm outline-none" onChange={(event) => setDepartmentFilter(event.target.value)} value={departmentFilter}>
              {[allFilter, ...options.departments].map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <select className="min-h-11 rounded-lg border border-slate-200/80 bg-white px-3 text-sm font-black text-slate-700 shadow-sm outline-none" onChange={(event) => setLevelFilter(event.target.value)} value={levelFilter}>
              {[allFilter, ...options.levels].map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <select className="min-h-11 rounded-lg border border-slate-200/80 bg-white px-3 text-sm font-black text-slate-700 shadow-sm outline-none" onChange={(event) => setVerificationFilter(event.target.value)} value={verificationFilter}>
              {[allFilter, ...verificationStatuses].map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <select className="min-h-11 rounded-lg border border-slate-200/80 bg-white px-3 text-sm font-black text-slate-700 shadow-sm outline-none" onChange={(event) => setAccountFilter(event.target.value)} value={accountFilter}>
              {[allFilter, ...accountStatuses].map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="p-5"><SkeletonLoader variant="table" /></div>
        ) : viewMode === 'table' ? (
          <UsersTable isFetching={isFetching} onAction={openAction} onPreview={setDrawerUser} users={scopedUsers} variant={type} />
        ) : (
          <motion.div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-3" layout>
            {scopedUsers.map((user) => <UserCard key={user.id} onAction={openAction} onPreview={setDrawerUser} user={user} />)}
            {!scopedUsers.length ? <UsersTable users={scopedUsers} /> : null}
          </motion.div>
        )}
      </SectionCard>

      <UserProfileDrawer isOpen={Boolean(drawerUser)} onClose={() => setDrawerUser(null)} user={drawerUser} />
      <UserActionModal action={actionState.action} isOpen={Boolean(actionState.user)} onClose={() => setActionState({ action: null, user: null })} onConfirm={confirmAction} user={actionState.user} />
      <VerificationModal isOpen={Boolean(verificationUser)} onClose={() => setVerificationUser(null)} onReject={rejectVerification} user={verificationUser} />
    </div>
  );
}
