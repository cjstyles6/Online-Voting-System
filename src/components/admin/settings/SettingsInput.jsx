export default function SettingsInput({ error, label, name, placeholder, register, type = 'text' }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-black text-slate-800">{label}</span>
      <input
        className={`min-h-12 w-full rounded-lg border bg-white px-4 text-sm font-semibold text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:ring-4 focus:ring-blue-700/10 ${
          error ? 'border-red-300 focus:border-red-400 focus:ring-red-500/10' : 'border-slate-200/80'
        }`}
        placeholder={placeholder}
        type={type}
        {...register(name)}
      />
      {error ? <p className="mt-2 text-xs font-bold text-red-600">{error.message}</p> : null}
    </label>
  );
}
