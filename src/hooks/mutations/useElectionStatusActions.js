import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys.js';
import { useAuth } from '@/hooks/useAuth.js';
import { electionService } from '@/services/supabase/electionService.js';

function labelStatus(status) {
  return String(status)
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function useElectionStatusActions() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id;

  return useMutation({
    mutationFn: ({ electionId, status }) =>
      electionService.updateAdminElectionStatus(electionId, status, { expectedUserId: userId }),
    onMutate: async ({ electionId, status }) => {
      await queryClient.cancelQueries({ queryKey: QUERY_KEYS.admin.all });
      const previousDetails = queryClient.getQueryData(QUERY_KEYS.admin.electionDetails(userId, electionId));

      queryClient.setQueryData(QUERY_KEYS.admin.electionDetails(userId, electionId), (current) =>
        current
          ? {
              ...current,
              status: labelStatus(status),
              statusRaw: status,
            }
          : current,
      );

      return { previousDetails };
    },
    onError: (_error, variables, context) => {
      if (context?.previousDetails) {
        queryClient.setQueryData(QUERY_KEYS.admin.electionDetails(userId, variables.electionId), context.previousDetails);
      }
    },
    onSettled: (_data, _error, variables) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.admin.all });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.admin.electionDetails(userId, variables.electionId) });
    },
  });
}
