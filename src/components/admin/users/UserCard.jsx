import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import UserActionMenu from './UserActionMenu';
import UserRoleBadge from './UserRoleBadge';
import UserStatusBadge from './UserStatusBadge';

function initials(name) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2);
}

function formatDate(value) {
  if (!value) {
    return 'Not set';
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Not set' : date.toLocaleDateString();
}

export default function UserCard({ user, onAction, onPreview }) {
  return (
    <motion.article
      layout
      className="rounded-lg border border-white/70 bg-white/78 p-5 shadow-sm shadow-slate-200/70 backdrop-blur-2xl transition hover:-translate-y-0.5 hover:shadow-[0_24px_70px_rgba(15,23,42,0.11)]"
    >
      <div className="flex items-start justify-between gap-4">
        <Link className="flex min-w-0 items-center gap-4" to={`/admin/users/${user.id}`}>
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#0b2d63] text-sm font-black text-white">
            {initials(user.fullName)}
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-base font-black text-slate-950">{user.fullName}</h3>
            <p className="mt-1 truncate text-sm font-semibold text-slate-500">{user.email}</p>
            <p className="mt-1 text-xs font-bold text-[#0b2d63]">{user.matricNumber || user.adminTitle}</p>
          </div>
        </Link>
        <UserActionMenu onAction={onAction} onPreview={onPreview} user={user} />
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {user.roles.map((role) => <UserRoleBadge key={role} role={role} />)}
        <UserStatusBadge status={user.verificationStatus} />
        <UserStatusBadge status={user.accountStatus} />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-400">Department</p>
          <p className="mt-2 text-sm font-black text-slate-800">{user.department}</p>
        </div>
        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-400">Last active</p>
          <p className="mt-2 text-sm font-black text-slate-800">{formatDate(user.lastActive)}</p>
        </div>
      </div>
    </motion.article>
  );
}
