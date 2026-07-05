import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { useAuth } from '@/hooks/useAuth.js';
import { studentPortalService } from '@/services/supabase/studentPortalService.js';

export function useUpdateStudentSettings() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id;

  return useMutation({
    mutationFn: (payload) => studentPortalService.updateStudentSettings(payload, { expectedUserId: userId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.student.settings(userId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.student.profile(userId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.student.dashboard(userId) });
    },
  });
}
