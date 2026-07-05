import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { authService } from '@/features/auth/authService.js';
import { supabase } from '@/lib/supabaseClient.js';

export const AuthContext = createContext(null);

const initialAuthState = {
  isLoading: true,
  profile: null,
  roles: [],
  session: null,
  user: null,
};

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState(initialAuthState);

  const hydrateAuth = useCallback(({ profile, roles = [], session, user }) => {
    setAuthState({
      isLoading: false,
      profile,
      roles,
      session,
      user,
    });
  }, []);

  const loadAuthState = useCallback(async () => {
    if (!supabase) {
      setAuthState({ ...initialAuthState, isLoading: false });
      return;
    }

    try {
      const session = await authService.getSession();

      if (!session?.user) {
        setAuthState({ ...initialAuthState, isLoading: false });
        return;
      }

      const account = await authService.getAccountContext(session.user.id);

      hydrateAuth({
        profile: account.profile,
        roles: account.roles,
        session,
        user: session.user,
      });
    } catch (error) {
      setAuthState({ ...initialAuthState, isLoading: false });
    }
  }, [hydrateAuth]);

  useEffect(() => {
    loadAuthState();

    if (!supabase) {
      return undefined;
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      window.setTimeout(() => {
        loadAuthState();
      }, 0);
    });

    return () => subscription.unsubscribe();
  }, [loadAuthState]);

  const value = useMemo(
    () => ({
      ...authState,
      hasRole: (role) => authState.roles.includes(role),
      hydrateAuth,
      isAuthenticated: Boolean(authState.session),
      refreshAuth: loadAuthState,
      signOut: authService.signOut,
    }),
    [authState, hydrateAuth, loadAuthState],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
