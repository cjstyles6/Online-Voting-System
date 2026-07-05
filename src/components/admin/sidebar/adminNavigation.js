import {
  BarChart3,
  FileClock,
  LayoutDashboard,
  Settings,
  UserSquare2,
  Users,
  Vote,
} from 'lucide-react';
import { ROUTES } from '@/constants/routes';

export const adminNavigationItems = [
  {
    path: ROUTES.admin.dashboard,
    label: 'Dashboard',
    icon: LayoutDashboard,
    match: [ROUTES.admin.dashboard],
  },
  {
    path: ROUTES.admin.elections,
    label: 'Elections',
    icon: Vote,
    match: [ROUTES.admin.elections],
  },
  {
    path: ROUTES.admin.candidates,
    label: 'Candidates',
    icon: UserSquare2,
    match: [ROUTES.admin.candidates],
  },
  {
    path: ROUTES.admin.users,
    label: 'Users',
    icon: Users,
    match: [ROUTES.admin.users],
  },
  {
    path: ROUTES.admin.results,
    label: 'Results',
    icon: BarChart3,
    match: [ROUTES.admin.results],
  },
  {
    path: ROUTES.admin.auditLogs,
    label: 'Audit Logs',
    icon: FileClock,
    match: [ROUTES.admin.auditLogs],
  },
  {
    path: ROUTES.admin.settings,
    label: 'Settings',
    icon: Settings,
    match: [ROUTES.admin.settings],
  },
];
