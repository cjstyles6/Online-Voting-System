import { supabase } from '@/lib/supabase/client.js';
import { unwrapSupabaseResponse } from './errors.js';

export const authService = {
  async getSession() {
    if (!supabase) {
      return null;
    }

    const data = unwrapSupabaseResponse(await supabase.auth.getSession());

    return data.session;
  },

  async getUser() {
    if (!supabase) {
      return null;
    }

    const data = unwrapSupabaseResponse(await supabase.auth.getUser());

    return data.user;
  },

  async signOut() {
    if (!supabase) {
      return;
    }

    unwrapSupabaseResponse(await supabase.auth.signOut());
  },
};
