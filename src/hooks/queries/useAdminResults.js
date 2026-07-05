import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { ROLES } from '@/constants/roles.js';
import { useAuth } from '@/hooks/useAuth.js';
import { adminResultService } from '@/services/supabase/adminResultService.js';

export function useAdminResults(filters = {}, { enabled = true } = {}) {
  const { hasRole, isAuthenticated, isLoading: isAuthLoading, user } = useAuth();
  const userId = user?.id;
  const queryFilters = {
    publication: filters.publication || 'All',
    search: filters.search || '',
    session: filters.session || 'All',
    status: filters.status || 'All',
  };

  return useQuery({
    queryKey: QUERY_KEYS.admin.results(userId, queryFilters),
    queryFn: () => adminResultService.getAdminResults({ expectedUserId: userId }),
    enabled: Boolean(enabled && !isAuthLoading && isAuthenticated && userId && hasRole(ROLES.admin)),
    keepPreviousData: true,
    staleTime: 30_000,
  });
}
