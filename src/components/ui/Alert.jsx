import { AlertCircle, CheckCircle2, Info, XCircle } from 'lucide-react';

const alertStyles = {
  error: {
    icon: XCircle,
    className: 'border-red-200 bg-red-50 text-red-800',
  },
  success: {
    icon: CheckCircle2,
    className: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  },
  info: {
    icon: Info,
    className: 'border-blue-200 bg-blue-50 text-blue-800',
  },
  warning: {
    icon: AlertCircle,
    className: 'border-amber-200 bg-amber-50 text-amber-800',
  },
};

export function Alert({ message, title, type = 'info' }) {
  if (!message) {
    return null;
  }

  const styles = alertStyles[type] || alertStyles.info;
  const Icon = styles.icon;

  return (
    <div className={`rounded-lg border px-4 py-3 ${styles.className}`} role="alert">
      <div className="flex gap-3">
        <Icon className="mt-0.5 shrink-0" size={18} />
        <div>
          {title ? <p className="text-sm font-bold">{title}</p> : null}
          <p className="text-sm leading-6">{message}</p>
        </div>
      </div>
    </div>
  );
}
