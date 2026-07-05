import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { useAuth } from '@/hooks/useAuth.js';
import { voteService } from '@/services/supabase/voteService.js';

export function useSubmitVote() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id;

  return useMutation({
    mutationFn: (payload) => voteService.submitVote(payload, { expectedUserId: userId }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.student.dashboard(userId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.student.voteNow(userId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.student.votingFlow(userId, variables.electionId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.student.elections(userId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.student.electionDetails(userId, variables.electionId) });
    },
  });
}
