import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { StudentSidebar } from '@/components/dashboard/sidebar/StudentSidebar.jsx';
import { StudentTopNavbar } from '@/components/dashboard/navbar/StudentTopNavbar.jsx';
import { useStudentDashboard } from '@/hooks/queries/useStudentDashboard.js';
import { useStudentNotifications } from '@/hooks/queries/useStudentNotifications.js';
import { useStudentRealtimeNotifications } from '@/hooks/realtime/useStudentRealtimeNotifications.js';

export function StudentDashboardLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { data: dashboardData } = useStudentDashboard();
  const { data: notificationData } = useStudentNotifications();
  useStudentRealtimeNotifications();
  const navbarNotifications = notificationData?.notifications || [];

  return (
    <div className="min-h-screen bg-[#eef4fb] text-slate-950">
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_14%_12%,rgba(59,130,246,0.18),transparent_30%),radial-gradient(circle_at_85%_0%,rgba(14,165,233,0.16),transparent_28%),linear-gradient(135deg,#f8fbff_0%,#eef4fb_50%,#e5eef9_100%)]" />
      <div className="fixed inset-0 bg-[linear-gradient(rgba(11,45,99,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(11,45,99,0.045)_1px,transparent_1px)] bg-[size:64px_64px] opacity-70" />

      <div className="relative flex min-h-screen">
        <div className="fixed inset-y-0 left-0 z-40 hidden w-72 lg:block">
          <StudentSidebar />
        </div>

        <AnimatePresence>
          {isSidebarOpen ? (
            <>
              <motion.button
                aria-label="Close sidebar"
                className="fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-sm lg:hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsSidebarOpen(false)}
                type="button"
              />
              <motion.div
                className="fixed inset-y-0 left-0 z-50 w-[min(19rem,calc(100vw-2rem))] lg:hidden"
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
              >
                <StudentSidebar isMobile onClose={() => setIsSidebarOpen(false)} />
              </motion.div>
            </>
          ) : null}
        </AnimatePresence>

        <div className="min-w-0 flex-1 lg:pl-72">
          <StudentTopNavbar
            notifications={navbarNotifications}
            onMenuClick={() => setIsSidebarOpen(true)}
            profile={dashboardData?.studentProfile}
          />

          <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
