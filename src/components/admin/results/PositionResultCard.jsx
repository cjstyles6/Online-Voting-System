export default function PositionResultCard({ position }) {
  return (
    <article className="rounded-lg border border-white/70 bg-white/78 p-5 shadow-sm shadow-slate-200/70 backdrop-blur-2xl">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.14em] text-[#0b2d63]/70">Position result</p>
          <h3 className="mt-2 text-xl font-black text-slate-950">{position.title}</h3>
        </div>
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-black text-[#0b2d63]">
          {position.totalVotes.toLocaleString()} votes
        </span>
      </div>

      <div className="mt-5 space-y-3">
        {position.candidates.map((candidate, index) => (
          <div className="rounded-lg bg-slate-50 p-4" key={candidate.id}>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-black text-slate-950">
                  {index + 1}. {candidate.name}
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-500">{candidate.department}</p>
              </div>
              <p className="text-sm font-black text-slate-800">{candidate.percentage}%</p>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
              <div className="h-full rounded-full bg-[#0b2d63]" style={{ width: `${candidate.percentage}%` }} />
            </div>
            <p className="mt-2 text-xs font-bold text-slate-500">{candidate.votes.toLocaleString()} votes</p>
          </div>
        ))}
      </div>
    </article>
  );
}
