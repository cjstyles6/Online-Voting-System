import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { authService } from '@/services/supabase/auth.service.js';

export function useAuthSession() {
  return useQuery({
    queryKey: QUERY_KEYS.auth.session,
    queryFn: authService.getSession,
  });
}

