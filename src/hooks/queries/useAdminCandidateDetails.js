import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { ROLES } from '@/constants/roles.js';
import { useAuth } from '@/hooks/useAuth.js';
import { adminCandidateService } from '@/services/supabase/adminCandidateService.js';

export function useAdminCandidateDetails(candidateId, { enabled = true } = {}) {
  const { hasRole, isAuthenticated, isLoading: isAuthLoading, user } = useAuth();
  const userId = user?.id;

  return useQuery({
    queryKey: QUERY_KEYS.admin.candidateDetails(userId, candidateId),
    queryFn: () => adminCandidateService.getAdminCandidateDetails(candidateId, { expectedUserId: userId }),
    enabled: Boolean(enabled && candidateId && !isAuthLoading && isAuthenticated && userId && hasRole(ROLES.admin)),
  });
}
