import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { ROLES } from '@/constants/roles.js';
import { useAuth } from '@/hooks/useAuth.js';
import { adminResultService } from '@/services/supabase/adminResultService.js';

export function useAdminResultDetails(electionId, { enabled = true } = {}) {
  const { hasRole, isAuthenticated, isLoading: isAuthLoading, user } = useAuth();
  const userId = user?.id;

  return useQuery({
    queryKey: QUERY_KEYS.admin.resultDetails(userId, electionId),
    queryFn: () => adminResultService.getAdminResultDetails(electionId, { expectedUserId: userId }),
    enabled: Boolean(enabled && electionId && !isAuthLoading && isAuthenticated && userId && hasRole(ROLES.admin)),
    staleTime: 30_000,
  });
}
