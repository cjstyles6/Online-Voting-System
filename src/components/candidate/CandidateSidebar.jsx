import { Link, NavLink } from 'react-router-dom';
import { BarChart3, GraduationCap, LayoutDashboard, Mail, Megaphone, Settings, UserRound, Vote, X } from 'lucide-react';
import { ROLES } from '@/constants/roles.js';
import { ROUTES } from '@/constants/routes.js';
import { useAuth } from '@/hooks/useAuth.js';

const navBase =
  'group flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition';
const candidateSidebarItems = [
  { label: 'Dashboard', href: ROUTES.candidate.dashboard, icon: LayoutDashboard },
  { label: 'Profile', href: ROUTES.candidate.profile, icon: UserRound },
  { label: 'Campaign', href: ROUTES.candidate.campaign, icon: Megaphone },
  { label: 'Analytics', href: ROUTES.candidate.analytics, icon: BarChart3 },
  { label: 'Messages', href: ROUTES.candidate.messages, icon: Mail },
  { label: 'Settings', href: ROUTES.candidate.settings, icon: Settings },
];
const studentPortalSidebarItem = { label: 'Student Portal', href: ROUTES.student.dashboard, icon: Vote };

export function CandidateSidebar({ isMobile = false, onClose, profile }) {
  const { roles = [] } = useAuth();
  const candidateProfile = profile || {
    campaignCompletion: 0,
    position: 'Candidate workspace',
  };
  const navigationItems = roles.includes(ROLES.student)
    ? [...candidateSidebarItems, studentPortalSidebarItem]
    : candidateSidebarItems;

  return (
    <aside className="flex h-full flex-col border-white/10 bg-[#06152d]/95 text-white shadow-[0_24px_80px_rgba(0,0,0,0.24)] backdrop-blur-2xl lg:border-r">
      <div className="flex min-h-20 items-center justify-between px-5">
        <Link className="flex items-center gap-3" to={ROUTES.candidate.dashboard}>
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-white text-[#08204b] shadow-lg shadow-blue-950/20">
            <GraduationCap size={24} />
          </span>
          <span>
            <span className="block text-sm font-black leading-tight">Candidate Portal</span>
            <span className="block text-xs font-semibold text-blue-100/70">Campaign workspace</span>
          </span>
        </Link>

        {isMobile ? (
          <button
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/10 text-white transition hover:bg-white/15"
            onClick={onClose}
            type="button"
          >
            <X size={18} />
          </button>
        ) : null}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-4">
        {navigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              className={({ isActive }) =>
                `${navBase} ${
                  isActive
                    ? 'bg-white text-[#08204b] shadow-lg shadow-blue-950/20'
                    : 'text-blue-50/76 hover:bg-white/10 hover:text-white'
                }`
              }
              key={item.label}
              onClick={onClose}
              to={item.href}
            >
              <Icon className="transition group-hover:scale-105" size={19} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4">
        <div className="rounded-lg border border-white/10 bg-white/10 p-4">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-100/60">Campaign status</p>
          <p className="mt-2 text-sm font-bold">{candidateProfile.position}</p>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-white"
              style={{ width: `${candidateProfile.campaignCompletion}%` }}
            />
          </div>
          <p className="mt-2 text-xs font-semibold text-blue-100/70">
            {candidateProfile.campaignCompletion}% campaign ready
          </p>
        </div>
      </div>
    </aside>
  );
}
