import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { ROLES } from '@/constants/roles.js';
import { useAuth } from '@/hooks/useAuth.js';
import { positionService } from '@/services/supabase/positionService.js';

export function useAdminPositions(electionId, params = {}, { enabled = true } = {}) {
  const { hasRole, isAuthenticated, isLoading: isAuthLoading, user } = useAuth();
  const userId = user?.id;
  const queryParams = {
    search: params.search || '',
    sortOrder: params.sortOrder || 'asc',
    status: params.status || 'all',
  };

  return useQuery({
    queryKey: QUERY_KEYS.admin.positions(userId, electionId, queryParams),
    queryFn: () => positionService.getAdminPositions({ electionId, expectedUserId: userId, ...queryParams }),
    enabled: Boolean(enabled && electionId && !isAuthLoading && isAuthenticated && userId && hasRole(ROLES.admin)),
    keepPreviousData: true,
  });
}
