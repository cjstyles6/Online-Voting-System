import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { ROLES } from '@/constants/roles.js';
import { useAuth } from '@/hooks/useAuth.js';
import { positionService } from '@/services/supabase/positionService.js';

export function useAdminPositionDetails(electionId, positionId, { enabled = true } = {}) {
  const { hasRole, isAuthenticated, isLoading: isAuthLoading, user } = useAuth();
  const userId = user?.id;

  return useQuery({
    queryKey: QUERY_KEYS.admin.positionDetails(userId, electionId, positionId),
    queryFn: () => positionService.getAdminPositionDetails(electionId, positionId, { expectedUserId: userId }),
    enabled: Boolean(enabled && electionId && positionId && !isAuthLoading && isAuthenticated && userId && hasRole(ROLES.admin)),
  });
}
