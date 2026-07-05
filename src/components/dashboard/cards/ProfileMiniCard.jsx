import { BadgeCheck, GraduationCap, Hash } from 'lucide-react';

export function ProfileMiniCard({ profile }) {
  return (
    <article className="dashboard-reveal rounded-2xl border border-white/80 bg-white/86 p-5 shadow-[0_18px_55px_rgba(15,23,42,0.08)] backdrop-blur-xl" id="profile">
      <div className="flex items-center gap-4">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0b2d63] to-blue-500 text-lg font-black text-white shadow-lg shadow-blue-900/20">
          {profile.avatarInitials}
        </span>
        <div className="min-w-0">
          <p className="truncate text-lg font-black text-slate-950">{profile.fullName}</p>
          <p className="mt-1 text-sm font-semibold text-slate-500">{profile.department}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-3">
        <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
          <Hash className="text-[#0b2d63]" size={18} />
          <span className="text-sm font-bold text-slate-700">{profile.matricNumber}</span>
        </div>
        <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
          <GraduationCap className="text-[#0b2d63]" size={18} />
          <span className="text-sm font-bold text-slate-700">{profile.level}</span>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-emerald-50 p-3">
          <span className="inline-flex items-center gap-2 text-sm font-black text-emerald-700">
            <BadgeCheck size={18} />
            {profile.verificationStatus}
          </span>
          <span className="rounded-full bg-white px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-emerald-700">
            Voter
          </span>
        </div>
      </div>
    </article>
  );
}
