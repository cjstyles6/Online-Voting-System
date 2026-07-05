import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ROUTES } from '@/constants/routes.js';
import { useAuthSession } from '@/hooks/useAuthSession.js';

export function ProtectedRoute() {
  const location = useLocation();
  const { data: session, isLoading } = useAuthSession();

  if (isLoading) {
    return null;
  }

  if (!session) {
    return <Navigate to={ROUTES.auth.login} replace state={{ from: location }} />;
  }

  return <Outlet />;
}

