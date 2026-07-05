import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { useAuth } from '@/hooks/useAuth.js';
import { adminUserService } from '@/services/supabase/adminUserService.js';

export function useRejectStudentVerification() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id;

  return useMutation({
    mutationFn: ({ targetUserId, reason }) =>
      adminUserService.rejectStudentVerification(targetUserId, reason, { expectedUserId: userId }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.admin.all });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.admin.userDetails(userId, variables.targetUserId) });
    },
  });
}
