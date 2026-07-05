import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { ROLES } from '@/constants/roles.js';
import { useAuth } from '@/hooks/useAuth.js';
import { electionService } from '@/services/supabase/electionService.js';

export function useAdminElectionDetails(electionId, { enabled = true } = {}) {
  const { hasRole, isAuthenticated, isLoading: isAuthLoading, user } = useAuth();
  const userId = user?.id;

  return useQuery({
    queryKey: QUERY_KEYS.admin.electionDetails(userId, electionId),
    queryFn: () => electionService.getAdminElectionDetails(electionId, { expectedUserId: userId }),
    enabled: Boolean(enabled && electionId && !isAuthLoading && isAuthenticated && userId && hasRole(ROLES.admin)),
  });
}
