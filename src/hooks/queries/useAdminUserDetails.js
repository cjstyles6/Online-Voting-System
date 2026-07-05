import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { ROLES } from '@/constants/roles.js';
import { useAuth } from '@/hooks/useAuth.js';
import { adminUserService } from '@/services/supabase/adminUserService.js';

export function useAdminUserDetails(targetUserId, { enabled = true } = {}) {
  const { hasRole, isAuthenticated, isLoading: isAuthLoading, user } = useAuth();
  const userId = user?.id;

  return useQuery({
    queryKey: QUERY_KEYS.admin.userDetails(userId, targetUserId),
    queryFn: () => adminUserService.getAdminUserDetails(targetUserId, { expectedUserId: userId }),
    enabled: Boolean(enabled && targetUserId && !isAuthLoading && isAuthenticated && userId && hasRole(ROLES.admin)),
  });
}
