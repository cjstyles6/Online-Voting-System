import { cn } from '@/utils/cn';

const roleStyles = {
  Admin: 'border-blue-200 bg-blue-50 text-blue-700',
  Student: 'border-slate-200 bg-slate-50 text-slate-700',
  Candidate: 'border-cyan-200 bg-cyan-50 text-cyan-700',
};

export default function UserRoleBadge({ role, className }) {
  return (
    <span className={cn('inline-flex rounded-full border px-2.5 py-1 text-xs font-black', roleStyles[role], className)}>
      {role}
    </span>
  );
}
