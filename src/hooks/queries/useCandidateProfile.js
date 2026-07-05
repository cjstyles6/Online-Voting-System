import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { ROLES } from '@/constants/roles.js';
import { useAuth } from '@/hooks/useAuth.js';
import { candidateDashboardService } from '@/services/supabase/candidateDashboardService.js';

export function useCandidateProfile({ enabled = true } = {}) {
  const { hasRole, isAuthenticated, isLoading: isAuthLoading, user } = useAuth();
  const userId = user?.id;

  return useQuery({
    queryKey: QUERY_KEYS.candidate.profile(userId),
    queryFn: () => candidateDashboardService.getCandidateProfile({ expectedUserId: userId }),
    enabled: Boolean(enabled && !isAuthLoading && isAuthenticated && userId && hasRole(ROLES.candidate)),
    staleTime: 30_000,
  });
}
