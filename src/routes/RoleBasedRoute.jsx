import { Navigate, Outlet } from 'react-router-dom';
import { ROUTES } from '@/constants/routes.js';
import { useAuth } from '@/hooks/useAuth.js';

export function RoleBasedRoute({ allowedRoles = [] }) {
  const { isLoading, roles } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#06152f] text-white">
        <p className="text-sm font-bold">Checking permissions...</p>
      </div>
    );
  }

  const canAccess = allowedRoles.length === 0 || allowedRoles.some((role) => roles.includes(role));

  if (!canAccess) {
    return <Navigate replace to={ROUTES.unauthorized} />;
  }

  return <Outlet />;
}

