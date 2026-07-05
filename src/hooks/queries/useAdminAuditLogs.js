import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { ROLES } from '@/constants/roles.js';
import { useAuth } from '@/hooks/useAuth.js';
import { adminAuditLogService } from '@/services/supabase/adminAuditLogService.js';

export function useAdminAuditLogs(filters = {}, { enabled = true } = {}) {
  const { hasRole, isAuthenticated, isLoading: isAuthLoading, user } = useAuth();
  const userId = user?.id;
  const queryFilters = {
    action: filters.action || 'All',
    actor: filters.actor || 'All',
    dateFrom: filters.dateFrom || '',
    dateTo: filters.dateTo || '',
    election: filters.election || 'All',
    entityType: filters.entityType || 'All',
    search: filters.search || '',
    severity: filters.severity || 'All',
  };

  return useQuery({
    queryKey: QUERY_KEYS.admin.auditLogs(userId, queryFilters),
    queryFn: () => adminAuditLogService.getAdminAuditLogs({ expectedUserId: userId }),
    enabled: Boolean(enabled && !isAuthLoading && isAuthenticated && userId && hasRole(ROLES.admin)),
    keepPreviousData: true,
    staleTime: 30_000,
  });
}
