import { requireSupabaseClient } from '@/lib/supabaseClient.js';

const roleLabels = {
  admin: 'Admin',
  candidate: 'Candidate',
  student: 'Student',
};

const actionCategories = {
  'auth.profile_created': 'Authentication',
  'candidate.approved': 'Candidate approvals',
  'candidate.rejected': 'Candidate approvals',
  'candidate.submitted': 'Candidate approvals',
  'election.created': 'Election actions',
  'election.status_changed': 'Election actions',
  'election.updated': 'Election actions',
  'position.created': 'Election actions',
  'results.generated': 'Result publishing',
  'results.published': 'Result publishing',
  'role.assigned': 'User management',
  'settings.updated': 'System settings',
  'student.rejected': 'User management',
  'student.verified': 'User management',
  'vote.cast': 'Voting events',
};

const criticalActions = new Set(['results.published', 'settings.updated', 'student.rejected']);
const warningActions = new Set(['candidate.rejected', 'election.status_changed']);
const noticeActions = new Set([
  'candidate.approved',
  'candidate.submitted',
  'election.created',
  'election.updated',
  'results.generated',
  'role.assigned',
  'student.verified',
]);

function assertNoError(response, label) {
  if (response.error) {
    response.error.message = `${label}: ${response.error.message}`;
    throw response.error;
  }

  return response.data;
}

function compact(items) {
  return items.filter(Boolean);
}

function labelText(value = '') {
  return String(value || '')
    .replaceAll('.', ' ')
    .replaceAll('_', ' ')
    .split(' ')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function roleLabel(role) {
  return roleLabels[role] || labelText(role) || 'Platform';
}

function fullName(profile) {
  const name = [profile?.first_name, profile?.last_name].filter(Boolean).join(' ').trim();
  return name || profile?.email || 'System';
}

function severityForAction(action) {
  if (criticalActions.has(action)) {
    return 'Critical';
  }

  if (warningActions.has(action)) {
    return 'Warning';
  }

  if (noticeActions.has(action)) {
    return 'Notice';
  }

  return 'Info';
}

function entityLabel(log, election) {
  if (election?.title) {
    return election.title;
  }

  return compact([labelText(log.entity_type), log.entity_id ? String(log.entity_id).slice(0, 8) : null]).join(' / ') || 'System';
}

function mapLog(log, { electionById, profileById }) {
  const profile = profileById.get(log.actor_id);
  const election = electionById.get(log.election_id);
  const metadata = log.metadata && typeof log.metadata === 'object' ? log.metadata : {};

  return {
    action: labelText(log.action),
    actionRaw: log.action,
    actionType: actionCategories[log.action] || labelText(log.action).split(' ')[0] || 'Audit',
    actorId: log.actor_id,
    actorName: profile ? fullName(profile) : 'System',
    actorRole: profile ? roleLabel(profile.primary_role) : 'Platform',
    afterData: log.after_data || null,
    beforeData: log.before_data || null,
    device: log.user_agent_hash || 'Not recorded',
    electionId: log.election_id,
    electionTitle: election?.title || 'No election context',
    entity: entityLabel(log, election),
    entityId: log.entity_id,
    entityType: labelText(log.entity_type),
    entityTypeRaw: log.entity_type,
    id: log.id,
    ipAddress: log.ip_hash || 'Not recorded',
    metadata: {
      ...metadata,
      after_data: log.after_data,
      before_data: log.before_data,
      entity_id: log.entity_id,
      election_id: log.election_id,
    },
    severity: severityForAction(log.action),
    timestamp: log.created_at,
  };
}

function buildFilters(logs) {
  return {
    actions: [...new Set(logs.map((log) => log.action).filter(Boolean))].sort(),
    actors: [...new Set(logs.map((log) => log.actorName).filter(Boolean))].sort(),
    elections: [...new Set(logs.map((log) => log.electionTitle).filter((title) => title && title !== 'No election context'))].sort(),
    entityTypes: [...new Set(logs.map((log) => log.entityType).filter(Boolean))].sort(),
    severities: ['Info', 'Notice', 'Warning', 'Critical'],
  };
}

async function getAuthenticatedUser(supabase, expectedUserId) {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    throw error;
  }

  if (!user?.id) {
    throw new Error('Please sign in before viewing audit logs.');
  }

  if (expectedUserId && expectedUserId !== user.id) {
    throw new Error('Authenticated user changed before the audit log request completed.');
  }

  return user;
}

export const adminAuditLogService = {
  async getAdminAuditLogs({ expectedUserId, limit = 250 } = {}) {
    const supabase = requireSupabaseClient();
    await getAuthenticatedUser(supabase, expectedUserId);

    const auditLogs = assertNoError(
      await supabase
        .from('audit_logs')
        .select('id,actor_id,action,entity_type,entity_id,election_id,before_data,after_data,metadata,ip_hash,user_agent_hash,created_at')
        .order('created_at', { ascending: false })
        .limit(limit),
      'Admin audit logs query',
    ) || [];
    const actorIds = [...new Set(auditLogs.map((log) => log.actor_id).filter(Boolean))];
    const electionIds = [...new Set(auditLogs.map((log) => log.election_id).filter(Boolean))];
    const [profilesResponse, electionsResponse] = await Promise.all([
      actorIds.length
        ? supabase.from('profiles').select('id,email,first_name,last_name,primary_role').in('id', actorIds)
        : Promise.resolve({ data: [], error: null }),
      electionIds.length
        ? supabase.from('elections').select('id,title,academic_session,status').in('id', electionIds)
        : Promise.resolve({ data: [], error: null }),
    ]);
    const profiles = assertNoError(profilesResponse, 'Admin audit actor profiles query') || [];
    const elections = assertNoError(electionsResponse, 'Admin audit elections query') || [];
    const profileById = new Map(profiles.map((profile) => [profile.id, profile]));
    const electionById = new Map(elections.map((election) => [election.id, election]));
    const logs = auditLogs.map((log) => mapLog(log, { electionById, profileById }));

    return {
      categories: [...new Set(logs.map((log) => log.actionType).filter(Boolean))].sort(),
      filters: buildFilters(logs),
      logs,
    };
  },
};
