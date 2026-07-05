import { Navigate, Outlet } from 'react-router-dom';
import { ROUTES } from '@/constants/routes.js';
import { getSessionRole, hasAllowedRole } from '@/utils/auth.js';
import { useAuthSession } from '@/hooks/useAuthSession.js';

export function RoleRoute({ allowedRoles = [] }) {
  const { data: session, isLoading } = useAuthSession();

  if (isLoading) {
    return null;
  }

  const role = getSessionRole(session);

  if (!hasAllowedRole(role, allowedRoles)) {
    return <Navigate to={ROUTES.unauthorized} replace />;
  }

  return <Outlet />;
}

