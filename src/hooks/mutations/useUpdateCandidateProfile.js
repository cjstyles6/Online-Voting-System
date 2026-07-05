import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { useAuth } from '@/hooks/useAuth.js';
import { candidateDashboardService } from '@/services/supabase/candidateDashboardService.js';

export function useUpdateCandidateProfile() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id;

  return useMutation({
    mutationFn: (payload) => candidateDashboardService.updateCandidateProfile(payload, { expectedUserId: userId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.candidate.all });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.student.all });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.admin.all });
    },
  });
}
