import {
  Bell,
  BriefcaseBusiness,
  Gauge,
  Medal,
  Settings,
  Trophy,
  UserRound,
  UsersRound,
  Vote,
} from "lucide-react";
import { ROUTES } from "@/constants/routes.js";

export const studentSidebarItems = [
  { label: "Dashboard", href: ROUTES.studentDashboard, icon: Gauge },
  { label: "Elections", href: ROUTES.student.elections, icon: Trophy },
  { label: "Candidates", href: ROUTES.student.candidates, icon: UsersRound },
  { label: "Vote Now", href: ROUTES.student.vote, icon: Vote },
  { label: "Results", href: ROUTES.student.results, icon: Medal },
  { label: "Notifications", href: ROUTES.student.notifications, icon: Bell },
  { label: "Profile", href: ROUTES.student.profile, icon: UserRound },
  { label: "Settings", href: ROUTES.student.settings, icon: Settings },
];

export const candidateStudentSidebarItem = {
  label: "Candidate Portal",
  href: ROUTES.candidate.dashboard,
  icon: BriefcaseBusiness,
};
