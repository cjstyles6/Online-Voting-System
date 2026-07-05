import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { useAuth } from '@/hooks/useAuth.js';
import { electionService } from '@/services/supabase/electionService.js';

export function useElectionDetails(electionId, { enabled = true } = {}) {
  const { isAuthenticated, isLoading: isAuthLoading, user } = useAuth();
  const userId = user?.id;

  return useQuery({
    queryKey: QUERY_KEYS.student.electionDetails(userId, electionId),
    queryFn: () => electionService.getElectionDetails(electionId, { expectedUserId: userId }),
    enabled: Boolean(enabled && electionId && !isAuthLoading && isAuthenticated && userId),
  });
}
