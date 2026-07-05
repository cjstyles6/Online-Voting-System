export default function SettingsSelect({ error, label, name, options = [], register }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-black text-slate-800">{label}</span>
      <select
        className={`min-h-12 w-full rounded-lg border bg-white px-4 text-sm font-black text-slate-800 shadow-sm outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-700/10 ${
          error ? 'border-red-300 focus:border-red-400 focus:ring-red-500/10' : 'border-slate-200/80'
        }`}
        {...register(name)}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {error ? <p className="mt-2 text-xs font-bold text-red-600">{error.message}</p> : null}
    </label>
  );
}
