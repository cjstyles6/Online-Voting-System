import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { ROLES } from '@/constants/roles.js';
import { useAuth } from '@/hooks/useAuth.js';
import { adminUserService } from '@/services/supabase/adminUserService.js';

export function useAdminUsers(filters = {}, { enabled = true } = {}) {
  const { hasRole, isAuthenticated, isLoading: isAuthLoading, user } = useAuth();
  const userId = user?.id;
  const queryFilters = {
    account: filters.account || 'All',
    department: filters.department || 'All',
    level: filters.level || 'All',
    role: filters.role || 'all',
    search: filters.search || '',
    verification: filters.verification || 'All',
  };

  return useQuery({
    queryKey: QUERY_KEYS.admin.users(userId, queryFilters),
    queryFn: () => adminUserService.getAdminUsers({ expectedUserId: userId, filters: queryFilters }),
    enabled: Boolean(enabled && !isAuthLoading && isAuthenticated && userId && hasRole(ROLES.admin)),
    keepPreviousData: true,
  });
}
