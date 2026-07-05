import { useLayoutEffect, useRef } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { useAdminSidebar } from '@/hooks/useAdminSidebar';
import AdminSidebar from '@/components/admin/sidebar/AdminSidebar';
import AdminNavbar from '@/components/admin/navbar/AdminNavbar';
import { PageTransition } from '@/components/admin/transitions/PageTransition';
import { ROLES } from '@/constants/roles';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/utils/cn';

export function AdminLayout() {
  const { user, hasRole } = useAuth();
  const layoutRef = useRef(null);
  const { 
    isOpen, 
    isMobileOpen, 
    toggleSidebar, 
    toggleMobileSidebar, 
    closeMobileSidebar 
  } = useAdminSidebar();

  const location = useLocation();

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      gsap.fromTo(
        '[data-admin-shell]',
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.35, ease: 'power2.out' },
      );
    }, layoutRef);

    return () => context.revert();
  }, []);

  if (!user || !hasRole(ROLES.admin)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return (
    <div ref={layoutRef} className="relative h-screen overflow-hidden bg-[#eef4fb] text-slate-950">
      <div className="fixed inset-0 bg-[linear-gradient(135deg,#f8fbff_0%,#eef4fb_52%,#e7effa_100%)]" />
      <div className="fixed inset-0 bg-[linear-gradient(rgba(11,45,99,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(11,45,99,0.045)_1px,transparent_1px)] bg-[size:64px_64px] opacity-70" />

      <div className="relative flex h-screen overflow-hidden" data-admin-shell>
        <AdminSidebar
          isOpen={isOpen}
          isMobileOpen={isMobileOpen}
          closeMobileSidebar={closeMobileSidebar}
          toggleSidebar={toggleSidebar}
        />

        <div
          className={cn(
            'flex h-screen min-w-0 flex-1 flex-col overflow-hidden transition-[padding] duration-300 ease-in-out lg:pl-[80px]',
            isOpen && 'lg:pl-[280px]',
          )}
        >
          <AdminNavbar
            toggleMobileSidebar={toggleMobileSidebar}
          />

          <main className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <div className="mx-auto w-full max-w-7xl">
              <AnimatePresence mode="wait">
                <PageTransition key={location.pathname}>
                  <Outlet />
                </PageTransition>
              </AnimatePresence>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
