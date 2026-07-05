import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MoreVertical } from 'lucide-react';
import { EmptyState } from '@/components/admin/ui';
import UserActionMenu from '@/components/admin/users/UserActionMenu';
import UserRoleBadge from '@/components/admin/users/UserRoleBadge';
import UserStatusBadge from '@/components/admin/users/UserStatusBadge';

function formatDate(value) {
  if (!value) {
    return 'Not set';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'Not set';
  }

  return date.toLocaleDateString();
}

export default function UsersTable({ users = [], isFetching = false, onAction, onPreview, variant = 'students' }) {
  if (!users.length) {
    return (
      <div className="p-6">
        <EmptyState
          icon={MoreVertical}
          title="No users found"
          description="Try a different search term, department, level, role, or status filter."
        />
      </div>
    );
  }

  return (
    <div className={`w-full overflow-x-auto transition ${isFetching ? 'opacity-60' : ''}`}>
      <table className="w-full min-w-[1180px] border-collapse text-left">
        <thead className="border-b border-slate-100/90 bg-slate-50/78 text-xs uppercase tracking-[0.14em] text-slate-500">
          <tr>
            <th className="px-5 py-4 font-black">User</th>
            <th className="px-5 py-4 font-black">{variant === 'admins' ? 'Admin title' : 'Matric number'}</th>
            <th className="px-5 py-4 font-black">{variant === 'admins' ? 'Permissions' : 'Department'}</th>
            {variant === 'candidates' ? <th className="px-5 py-4 font-black">Candidate profile</th> : null}
            <th className="px-5 py-4 font-black">Roles</th>
            <th className="px-5 py-4 font-black">Verification</th>
            <th className="px-5 py-4 font-black">Account</th>
            <th className="px-5 py-4 font-black">Last active</th>
            <th className="px-5 py-4 text-right font-black">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100/90">
          {users.map((user, index) => (
            <motion.tr
              animate={{ opacity: 1, y: 0 }}
              className="group bg-white/35 transition-colors hover:bg-blue-50/45"
              initial={{ opacity: 0, y: 10 }}
              key={user.id}
              transition={{ duration: 0.22, delay: index * 0.025 }}
            >
              <td className="px-5 py-4">
                <Link className="font-black text-slate-950 transition hover:text-[#0b2d63]" to={`/admin/users/${user.id}`}>
                  {user.fullName}
                </Link>
                <p className="mt-1 text-xs font-semibold text-slate-500">{user.email}</p>
              </td>
              <td className="px-5 py-4 text-sm font-bold text-slate-700">
                {variant === 'admins' ? user.adminTitle : user.matricNumber}
                {user.level ? <p className="mt-1 text-xs font-semibold text-slate-400">{user.level} Level</p> : null}
              </td>
              <td className="px-5 py-4 text-sm font-bold text-slate-700">
                {variant === 'admins'
                  ? Object.keys(user.permissions || {}).length
                    ? `${Object.keys(user.permissions || {}).length} permission groups`
                    : 'Permissions placeholder'
                  : user.department}
                {user.faculty && variant !== 'admins' ? <p className="mt-1 text-xs font-semibold text-slate-400">{user.faculty}</p> : null}
              </td>
              {variant === 'candidates' ? (
                <td className="px-5 py-4 text-sm font-bold text-slate-700">
                  {user.positionContested}
                  <p className="mt-1 text-xs font-semibold text-slate-400">{user.electionContested}</p>
                  <p className="mt-1 text-xs font-black text-[#0b2d63]">{user.candidateApprovalStatus}</p>
                </td>
              ) : null}
              <td className="px-5 py-4">
                <div className="flex flex-wrap gap-1.5">
                  {user.roles.map((role) => <UserRoleBadge key={role} role={role} />)}
                </div>
              </td>
              <td className="px-5 py-4">
                <UserStatusBadge status={user.verificationStatus} />
              </td>
              <td className="px-5 py-4">
                <UserStatusBadge status={user.accountStatus} />
              </td>
              <td className="px-5 py-4 text-sm font-semibold text-slate-600">
                {formatDate(user.lastActive)}
                <p className="mt-1 text-xs font-semibold text-slate-400">Created {formatDate(user.createdAt)}</p>
              </td>
              <td className="px-5 py-4">
                <div className="flex justify-end">
                  <UserActionMenu onAction={onAction} onPreview={onPreview} user={user} />
                </div>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
