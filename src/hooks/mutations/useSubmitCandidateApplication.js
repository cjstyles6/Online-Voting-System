import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { useAuth } from '@/hooks/useAuth.js';
import { candidateService } from '@/services/supabase/candidateService.js';

export function useSubmitCandidateApplication() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id;

  return useMutation({
    mutationFn: (payload) => candidateService.submitApplication(payload, { expectedUserId: userId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.student.dashboard(userId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.student.candidateApplicationOptions(userId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.student.candidates(userId) });
    },
  });
}
