import { AlertCircle } from 'lucide-react';

export function CandidateFormField({
  as = 'input',
  error,
  label,
  name,
  options = [],
  placeholder,
  register,
  rows = 4,
}) {
  const inputId = `candidate-${name}`;
  const sharedClass = `mt-2 w-full rounded-2xl border bg-white px-4 text-sm text-slate-950 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-700 focus:ring-4 focus:ring-blue-700/10 ${
    error ? 'border-red-300 focus:border-red-500 focus:ring-red-500/10' : 'border-slate-200'
  }`;

  return (
    <div>
      <label className="text-sm font-black text-slate-800" htmlFor={inputId}>
        {label}
      </label>

      {as === 'textarea' ? (
        <textarea
          className={`${sharedClass} min-h-32 py-3`}
          id={inputId}
          placeholder={placeholder}
          rows={rows}
          {...register(name)}
        />
      ) : as === 'select' ? (
        <select className={`${sharedClass} min-h-12`} id={inputId} {...register(name)}>
          <option value="">Select {label.toLowerCase()}</option>
          {options.map((option) => (
            <option key={option.value ?? option} value={option.value ?? option}>
              {option.label ?? option}
            </option>
          ))}
        </select>
      ) : (
        <input
          className={`${sharedClass} min-h-12`}
          id={inputId}
          placeholder={placeholder}
          type="text"
          {...register(name)}
        />
      )}

      {error ? (
        <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
          <AlertCircle size={14} />
          {error.message}
        </p>
      ) : null}
    </div>
  );
}
