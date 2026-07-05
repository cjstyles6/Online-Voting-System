import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { useAuth } from '@/hooks/useAuth.js';
import { requireSupabaseClient } from '@/lib/supabaseClient.js';

export function useStudentRealtimeNotifications({ enabled = true } = {}) {
  const queryClient = useQueryClient();
  const { isAuthenticated, isLoading: isAuthLoading, user } = useAuth();
  const userId = user?.id;

  useEffect(() => {
    if (!enabled || isAuthLoading || !isAuthenticated || !userId) {
      return undefined;
    }

    let channel;

    try {
      const supabase = requireSupabaseClient();
      const invalidateStudentFeeds = () => {
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.student.notifications(userId) });
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.student.results(userId) });
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.student.dashboard(userId) });
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.student.elections(userId) });
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.student.voteNow(userId) });
      };

      channel = supabase
        .channel(`student-notifications-${userId}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            filter: 'is_published=eq.true',
            schema: 'public',
            table: 'result_snapshots',
          },
          invalidateStudentFeeds,
        )
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'elections',
          },
          invalidateStudentFeeds,
        )
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            filter: `user_id=eq.${userId}`,
            schema: 'public',
            table: 'candidates',
          },
          invalidateStudentFeeds,
        )
        .subscribe();
    } catch {
      return undefined;
    }

    return () => {
      if (channel) {
        requireSupabaseClient().removeChannel(channel);
      }
    };
  }, [enabled, isAuthLoading, isAuthenticated, queryClient, userId]);
}
