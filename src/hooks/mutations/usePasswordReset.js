import { useMutation } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth.js';
import { studentPortalService } from '@/services/supabase/studentPortalService.js';

export function usePasswordReset() {
  const { user } = useAuth();
  const userId = user?.id;

  return useMutation({
    mutationFn: (payload) => studentPortalService.requestPasswordReset(payload, { expectedUserId: userId }),
  });
}
