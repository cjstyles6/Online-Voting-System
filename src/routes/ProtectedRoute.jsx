import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ROUTES } from '@/constants/routes.js';
import { useAuth } from '@/hooks/useAuth.js';

export function ProtectedRoute() {
  const location = useLocation();
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#06152f] text-white">
        <p className="text-sm font-bold">Checking secure session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate replace state={{ from: location }} to={ROUTES.auth.login} />;
  }

  return <Outlet />;
}

