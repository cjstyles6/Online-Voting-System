export default function BrandingPreviewCard({ primaryColor, platformName, universityName }) {
  return (
    <div className="overflow-hidden rounded-lg border border-white/70 bg-white p-4 shadow-sm">
      <div className="rounded-lg p-5 text-white" style={{ backgroundColor: primaryColor || '#0b2d63' }}>
        <p className="text-xs font-black uppercase tracking-[0.18em] text-white/70">Brand preview</p>
        <h3 className="mt-4 text-2xl font-black tracking-tight">{platformName || 'Online Voting System'}</h3>
        <p className="mt-2 text-sm font-semibold text-white/78">{universityName || 'University name'}</p>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-400">Logo</p>
          <p className="mt-2 text-sm font-black text-slate-800">Placeholder</p>
        </div>
        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-400">Banner</p>
          <p className="mt-2 text-sm font-black text-slate-800">Placeholder</p>
        </div>
      </div>
    </div>
  );
}
