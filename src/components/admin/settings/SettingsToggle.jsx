export default function SettingsToggle({ description, disabled, label, name, register }) {
  return (
    <label className={`flex items-center justify-between gap-4 rounded-lg border border-slate-200/80 bg-white px-4 py-3 shadow-sm ${disabled ? 'opacity-60' : ''}`}>
      <span>
        <span className="block text-sm font-black text-slate-900">{label}</span>
        {description ? <span className="mt-1 block text-xs font-semibold leading-5 text-slate-500">{description}</span> : null}
      </span>
      <input className="peer sr-only" disabled={disabled} type="checkbox" {...register(name)} />
      <span className="relative h-6 w-11 shrink-0 rounded-full bg-slate-200 transition after:absolute after:left-1 after:top-1 after:h-4 after:w-4 after:rounded-full after:bg-white after:shadow-sm after:transition peer-checked:bg-[#0b2d63] peer-checked:after:translate-x-5 peer-focus:ring-4 peer-focus:ring-blue-700/10" />
    </label>
  );
}
