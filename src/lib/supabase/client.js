import { createClient } from '@supabase/supabase-js';
import { env } from '@/config/env.js';

export const supabase = env.supabase.isConfigured
  ? createClient(env.supabase.url, env.supabase.publishableKey, {
      auth: {
        autoRefreshToken: true,
        detectSessionInUrl: true,
        persistSession: true,
      },
    })
  : null;

export function requireSupabaseClient() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to .env.');
  }

  return supabase;
}
