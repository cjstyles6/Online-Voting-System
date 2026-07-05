import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { useAuth } from '@/hooks/useAuth.js';
import { resultService } from '@/services/supabase/resultService.js';

export function useStudentResults({ enabled = true } = {}) {
  const { isAuthenticated, isLoading: isAuthLoading, user } = useAuth();
  const userId = user?.id;

  return useQuery({
    queryKey: QUERY_KEYS.student.results(userId),
    queryFn: () => resultService.getStudentResults({ expectedUserId: userId }),
    enabled: Boolean(enabled && !isAuthLoading && isAuthenticated && userId),
  });
}
