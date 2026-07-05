import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { useAuth } from '@/hooks/useAuth.js';
import { electionService } from '@/services/supabase/electionService.js';

export function useElections({ enabled = true } = {}) {
  const { isAuthenticated, isLoading: isAuthLoading, user } = useAuth();
  const userId = user?.id;

  return useQuery({
    queryKey: QUERY_KEYS.student.elections(userId),
    queryFn: () => electionService.getElections({ expectedUserId: userId }),
    enabled: Boolean(enabled && !isAuthLoading && isAuthenticated && userId),
  });
}
