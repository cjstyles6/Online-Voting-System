import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { useAuth } from '@/hooks/useAuth.js';
import { voteService } from '@/services/supabase/voteService.js';

export function useVoteNow({ enabled = true } = {}) {
  const { isAuthenticated, isLoading: isAuthLoading, user } = useAuth();
  const userId = user?.id;

  return useQuery({
    queryKey: QUERY_KEYS.student.voteNow(userId),
    queryFn: () => voteService.getVoteNow({ expectedUserId: userId }),
    enabled: Boolean(enabled && !isAuthLoading && isAuthenticated && userId),
  });
}

export function useVotingFlow(electionId, { enabled = true } = {}) {
  const { isAuthenticated, isLoading: isAuthLoading, user } = useAuth();
  const userId = user?.id;

  return useQuery({
    queryKey: QUERY_KEYS.student.votingFlow(userId, electionId),
    queryFn: () => voteService.getVotingFlow(electionId, { expectedUserId: userId }),
    enabled: Boolean(enabled && electionId && !isAuthLoading && isAuthenticated && userId),
  });
}
