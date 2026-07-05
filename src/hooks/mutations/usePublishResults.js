import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { useAuth } from '@/hooks/useAuth.js';
import { adminResultService } from '@/services/supabase/adminResultService.js';

export function usePublishResults() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id;

  return useMutation({
    mutationFn: ({ electionId, publish }) =>
      adminResultService.publishResult(electionId, publish, { expectedUserId: userId }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.admin.all });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.admin.resultDetails(userId, variables.electionId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.student.all });
    },
  });
}
