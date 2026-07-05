import { useEffect } from 'react';
import { queryClient } from './queryClient.js';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { supabase } from '@/lib/supabase/client.js';

export function AuthEventsProvider({ children }) {
  useEffect(() => {
    if (!supabase) {
      return undefined;
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.auth.all });
    });

    return () => subscription.unsubscribe();
  }, []);

  return children;
}
