import { cn } from '@/utils/cn';

const severityStyles = {
  Info: 'border-blue-200 bg-blue-50 text-blue-700',
  Notice: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Warning: 'border-amber-200 bg-amber-50 text-amber-700',
  Critical: 'border-red-200 bg-red-50 text-red-700',
};

export default function AuditSeverityBadge({ severity, className }) {
  return (
    <span className={cn('inline-flex rounded-full border px-2.5 py-1 text-xs font-black', severityStyles[severity] || severityStyles.Info, className)}>
      {severity}
    </span>
  );
}
