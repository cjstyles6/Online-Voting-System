import { useState } from 'react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';

export function PasswordInput({
  autoComplete = 'current-password',
  error,
  label = 'Password',
  name = 'password',
  placeholder = 'Enter your password',
  register,
}) {
  const [isVisible, setIsVisible] = useState(false);
  const inputId = `auth-${name}`;

  return (
    <div>
      <label className="text-xs font-bold text-slate-800 sm:text-sm" htmlFor={inputId}>
        {label}
      </label>
      <div className="relative mt-2">
        <input
          autoComplete={autoComplete}
          className={`min-h-11 w-full rounded-lg border bg-white px-4 pr-12 text-sm text-slate-950 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-700 focus:ring-4 focus:ring-blue-700/10 ${
            error ? 'border-red-300 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200'
          }`}
          id={inputId}
          placeholder={placeholder}
          type={isVisible ? 'text' : 'password'}
          {...register(name)}
        />
        <button
          aria-label={isVisible ? 'Hide password' : 'Show password'}
          className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          onClick={() => setIsVisible((value) => !value)}
          type="button"
        >
          {isVisible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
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
