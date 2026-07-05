import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { useAuth } from '@/hooks/useAuth.js';
import { candidateService } from '@/services/supabase/candidateService.js';

export function useCandidates({ enabled = true } = {}) {
  const { isAuthenticated, isLoading: isAuthLoading, user } = useAuth();
  const userId = user?.id;

  return useQuery({
    queryKey: QUERY_KEYS.student.candidates(userId),
    queryFn: () => candidateService.getCandidates({ expectedUserId: userId }),
    enabled: Boolean(enabled && !isAuthLoading && isAuthenticated && userId),
  });
}
