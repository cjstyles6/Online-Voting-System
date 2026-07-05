import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { ROLES } from '@/constants/roles.js';
import { useAuth } from '@/hooks/useAuth.js';
import { adminCandidateService } from '@/services/supabase/adminCandidateService.js';

export function useAdminCandidates(filters = {}, { enabled = true } = {}) {
  const { hasRole, isAuthenticated, isLoading: isAuthLoading, user } = useAuth();
  const userId = user?.id;
  const queryFilters = {
    department: filters.department || 'All',
    election: filters.election || 'All',
    position: filters.position || 'All',
    search: filters.search || '',
    status: filters.status || 'All',
  };

  return useQuery({
    queryKey: QUERY_KEYS.admin.candidates(userId, queryFilters),
    queryFn: () => adminCandidateService.getAdminCandidates({ expectedUserId: userId, filters: queryFilters }),
    enabled: Boolean(enabled && !isAuthLoading && isAuthenticated && userId && hasRole(ROLES.admin)),
    keepPreviousData: true,
  });
}
