import { AlertCircle } from 'lucide-react';

export function AuthInput({
  autoComplete,
  error,
  icon: Icon,
  label,
  name,
  placeholder,
  register,
  type = 'text',
}) {
  const inputId = `auth-${name}`;

  return (
    <div>
      <label className="text-xs font-bold text-slate-800 sm:text-sm" htmlFor={inputId}>
        {label}
      </label>
      <div className="relative mt-2">
        {Icon ? (
          <Icon className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
        ) : null}
        <input
          autoComplete={autoComplete}
          className={`min-h-11 w-full rounded-lg border bg-white px-4 text-sm text-slate-950 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-700 focus:ring-4 focus:ring-blue-700/10 ${
            Icon ? 'pl-11' : ''
          } ${error ? 'border-red-300 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200'}`}
          id={inputId}
          placeholder={placeholder}
          type={type}
          {...register(name)}
        />
      </div>
      {error ? (
        <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
          <AlertCircle size={14} />
          {error.message}
        </p>
      ) : null}
    </div>
  );
}
