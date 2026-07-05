import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { ROLES } from '@/constants/roles.js';
import { useAuth } from '@/hooks/useAuth.js';
import { electionService } from '@/services/supabase/electionService.js';

export function useAdminElections(params = {}, { enabled = true } = {}) {
  const { hasRole, isAuthenticated, isLoading: isAuthLoading, user } = useAuth();
  const userId = user?.id;
  const queryParams = {
    page: params.page || 1,
    pageSize: params.pageSize || 10,
    search: params.search || '',
    sortBy: params.sortBy || 'updated_desc',
    status: params.status || 'all',
  };

  return useQuery({
    queryKey: QUERY_KEYS.admin.elections(userId, queryParams),
    queryFn: () => electionService.getAdminElections({ ...queryParams, expectedUserId: userId }),
    enabled: Boolean(enabled && !isAuthLoading && isAuthenticated && userId && hasRole(ROLES.admin)),
    keepPreviousData: true,
  });
}
