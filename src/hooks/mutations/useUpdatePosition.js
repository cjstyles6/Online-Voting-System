import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { useAuth } from '@/hooks/useAuth.js';
import { positionService } from '@/services/supabase/positionService.js';

export function useUpdatePosition(electionId, positionId) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id;

  return useMutation({
    mutationFn: (payload) =>
      positionService.updateAdminPosition(electionId, positionId, payload, { expectedUserId: userId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.admin.all });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.admin.positions(userId, electionId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.admin.positionDetails(userId, electionId, positionId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.admin.electionDetails(userId, electionId) });
    },
  });
}
