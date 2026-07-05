import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { useAuth } from '@/hooks/useAuth.js';
import { adminCandidateService } from '@/services/supabase/adminCandidateService.js';

export function useRejectCandidate() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id;

  return useMutation({
    mutationFn: ({ candidateId, reason }) =>
      adminCandidateService.rejectCandidate(candidateId, reason, { expectedUserId: userId }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.admin.all });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.admin.candidateDetails(userId, variables.candidateId) });
    },
  });
}
