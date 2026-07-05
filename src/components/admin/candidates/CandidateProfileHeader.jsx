import CandidateStatusBadge from './CandidateStatusBadge';

export default function CandidateProfileHeader({ candidate }) {
  return (
    <section className="relative overflow-hidden rounded-lg border border-white/70 bg-[#06152d] text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)]">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:52px_52px] opacity-40" />
      <div className="relative grid gap-6 p-6 sm:p-7 lg:grid-cols-[auto_1fr_auto] lg:items-center">
        <img
          alt={candidate.fullName}
          className="h-24 w-24 rounded-lg border border-white/20 object-cover shadow-[0_20px_60px_rgba(0,0,0,0.22)]"
          src={candidate.imageUrl}
        />
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <CandidateStatusBadge status={candidate.status} />
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-black text-blue-50">
              {candidate.priority} priority
            </span>
          </div>
          <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">{candidate.fullName}</h1>
          <p className="mt-2 text-base font-semibold text-blue-50/82">{candidate.slogan}</p>
          <p className="mt-3 text-sm font-medium text-blue-50/70">
            {candidate.department} / {candidate.level} Level
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:w-64">
          <div className="rounded-lg border border-white/10 bg-white/10 p-4">
            <p className="text-xs font-black uppercase tracking-[0.14em] text-blue-100/70">Position</p>
            <p className="mt-2 text-sm font-black">{candidate.position}</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-white p-4 text-[#0b2d63]">
            <p className="text-xs font-black uppercase tracking-[0.14em] text-[#0b2d63]/60">Readiness</p>
            <p className="mt-2 text-2xl font-black">{candidate.campaignReadiness}%</p>
          </div>
        </div>
      </div>
    </section>
  );
}
