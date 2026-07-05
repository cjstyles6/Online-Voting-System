import { useState, useCallback, useEffect } from "react";

const STORAGE_KEY = 'admin-sidebar-expanded';

export function useAdminSidebar() {
  const [isOpen, setIsOpen] = useState(true);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const savedPreference = window.localStorage.getItem(STORAGE_KEY);
      const prefersOpen = savedPreference ? savedPreference === 'true' : true;

      if (window.innerWidth < 1024) {
        setIsOpen(false);
        setIsMobileOpen(false);
      } else {
        setIsOpen(prefersOpen);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMobileOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleSidebar = useCallback(() => {
    setIsOpen((prev) => {
      const next = !prev;
      window.localStorage.setItem(STORAGE_KEY, String(next));
      return next;
    });
  }, []);

  const toggleMobileSidebar = useCallback(
    () => setIsMobileOpen((prev) => !prev),
    [],
  );
  const closeMobileSidebar = useCallback(() => setIsMobileOpen(false), []);

  return {
    isOpen,
    isMobileOpen,
    toggleSidebar,
    toggleMobileSidebar,
    closeMobileSidebar,
  };
}
