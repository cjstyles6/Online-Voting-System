import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { adminNavigationItems } from '@/components/admin/sidebar/adminNavigation';

function toTitle(segment) {
  return segment
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export default function AdminBreadcrumbs() {
  const location = useLocation();
  const segments = location.pathname.split('/').filter(Boolean).slice(1);
  const currentSection = adminNavigationItems.find((item) => location.pathname.startsWith(item.path));

  if (!segments.length) {
    return null;
  }

  return (
    <nav className="hidden min-w-0 items-center gap-2 text-xs font-bold text-slate-500 xl:flex" aria-label="Admin breadcrumb">
      <Link
        to="/admin/dashboard"
        className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/70 bg-white/70 text-[#0b2d63] shadow-sm transition hover:-translate-y-0.5 hover:bg-white"
        aria-label="Admin dashboard"
      >
        <Home size={15} />
      </Link>

      {segments.map((segment, index) => {
        const path = `/admin/${segments.slice(0, index + 1).join('/')}`;
        const isLast = index === segments.length - 1;
        const label = index === 0 && currentSection ? currentSection.label : toTitle(segment);

        return (
          <span className="flex min-w-0 items-center gap-2" key={path}>
            <ChevronRight size={14} className="text-slate-300" />
            {isLast ? (
              <span className="max-w-44 truncate text-slate-800">{label}</span>
            ) : (
              <Link className="max-w-36 truncate transition hover:text-[#0b2d63]" to={path}>
                {label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
