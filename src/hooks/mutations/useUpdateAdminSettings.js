import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { useAuth } from '@/hooks/useAuth.js';
import { adminSettingsService } from '@/services/supabase/adminSettingsService.js';

export function useUpdateAdminSettings() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id;

  return useMutation({
    mutationFn: (payload) => adminSettingsService.updateAdminSettings(payload, { expectedUserId: userId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.admin.settings(userId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.admin.auditLogs(userId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.student.all });
    },
  });
}
