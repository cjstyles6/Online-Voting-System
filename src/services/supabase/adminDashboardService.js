import { ROUTES } from '@/constants/routes.js';
import { requireSupabaseClient } from '@/lib/supabaseClient.js';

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

function titleCaseStatus(status = '') {
  return String(status)
    .split('_')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ') || 'Pending';
}

function fullName(profile) {
  return [profile?.first_name, profile?.last_name].filter(Boolean).join(' ').trim() || profile?.email || 'Unknown user';
}

function formatDateTime(value) {
  if (!value) {
    return 'Not scheduled';
  }

  return new Intl.DateTimeFormat('en-NG', {
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    month: 'short',
  }).format(new Date(value));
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
    throw new Error('No authenticated Supabase user is available for the admin dashboard.');
  }

  if (expectedUserId && expectedUserId !== user.id) {
    throw new Error('Authenticated user changed before the admin dashboard loaded.');
  }

  return user;
}

function groupBy(items, key) {
  return items.reduce((groups, item) => {
    const groupKey = item[key];
    const current = groups.get(groupKey) || [];
    groups.set(groupKey, [...current, item]);
    return groups;
  }, new Map());
}

function buildRoleMap(profiles, roles) {
  return profiles.reduce((map, profile) => {
    const activeRoles = roles
      .filter((role) => role.user_id === profile.id && role.is_active)
      .map((role) => role.role);
    map.set(profile.id, [...new Set(compact([profile.primary_role, ...activeRoles]))]);
    return map;
  }, new Map());
}

function isStudent(profile, roleMap) {
  return roleMap.get(profile.id)?.includes('student');
}

function isActiveElection(election, now = new Date()) {
  return (
    election.status === 'active' &&
    new Date(election.voting_starts_at) <= now &&
    new Date(election.voting_ends_at) >= now
  );
}

function isUpcomingElection(election, now = new Date()) {
  return (
    ['scheduled', 'active', 'paused'].includes(election.status) &&
    new Date(election.voting_starts_at) > now
  );
}

function isCompletedElection(election, now = new Date()) {
  return election.status === 'completed' || (election.status === 'active' && new Date(election.voting_ends_at) < now);
}

function mapElectionRow(election, { positionsByElection, votesByElection }) {
  const positions = positionsByElection.get(election.id) || [];
  const votes = votesByElection.get(election.id) || [];

  return {
    academicSession: election.academic_session || 'Not set',
    actionRoute: ROUTES.admin.electionDetails(election.id),
    id: election.id,
    positionsCount: positions.filter((position) => position.is_active).length,
    status: titleCaseStatus(election.status),
    statusRaw: election.status,
    title: election.title,
    votingEndsAt: election.voting_ends_at,
    votingStartsAt: election.voting_starts_at,
    votingWindow: `${formatDateTime(election.voting_starts_at)} - ${formatDateTime(election.voting_ends_at)}`,
    votesCast: votes.length,
  };
}

function buildTurnout({ elections, positionsByElection, verifiedStudentsCount, votesByElection }) {
  const measurable = elections.filter((election) => isActiveElection(election) || isCompletedElection(election));

  if (!verifiedStudentsCount || !measurable.length) {
    return 0;
  }

  const percentages = measurable.map((election) => {
    const positions = (positionsByElection.get(election.id) || []).filter((position) => position.is_active);
    const possibleVotes = verifiedStudentsCount * positions.length;
    const castVotes = (votesByElection.get(election.id) || []).length;
    return possibleVotes ? Math.min(100, Math.round((castVotes / possibleVotes) * 100)) : 0;
  });

  return Math.round(percentages.reduce((sum, value) => sum + value, 0) / percentages.length);
}

function mapCandidateQueue(candidate) {
  return {
    actionRoute: ROUTES.admin.candidateDetails(candidate.id),
    displayName: candidate.display_name,
    election: candidate.elections?.title || 'Election not assigned',
    id: candidate.id,
    position: candidate.positions?.title || 'Position not assigned',
    status: titleCaseStatus(candidate.status),
    submittedAt: candidate.submitted_at || candidate.created_at,
    submittedLabel: formatDateTime(candidate.submitted_at || candidate.created_at),
  };
}

function mapVerificationQueue(verification, profile) {
  return {
    actionRoute: ROUTES.admin.userDetails(verification.user_id),
    department: verification.department || 'Department pending',
    email: profile?.email || '',
    fullName: fullName(profile),
    id: verification.id,
    level: verification.level || 'Level pending',
    status: titleCaseStatus(verification.status),
    studentNumber: verification.student_number,
    submittedAt: verification.updated_at || verification.created_at,
    submittedLabel: formatDateTime(verification.updated_at || verification.created_at),
    userId: verification.user_id,
  };
}

function mapAuditLog(log, profile) {
  return {
    action: titleCaseStatus(String(log.action).replaceAll('.', ' ')),
    actor: profile ? fullName(profile) : 'System action',
    createdAt: log.created_at,
    createdLabel: formatDateTime(log.created_at),
    entityType: log.entity_type,
    id: log.id,
    metadata: log.metadata || {},
  };
}

export const adminDashboardService = {
  async getAdminDashboard({ expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    await getAuthenticatedUser(supabase, expectedUserId);

    const [
      profilesResponse,
      rolesResponse,
      verificationsResponse,
      electionsResponse,
      positionsResponse,
      candidatesResponse,
      votesResponse,
      resultSnapshotsResponse,
      auditLogsResponse,
    ] = await Promise.all([
      supabase
        .from('profiles')
        .select('id,email,first_name,last_name,primary_role,verification_status,is_active,created_at'),
      supabase
        .from('user_roles')
        .select('user_id,role,is_active'),
      supabase
        .from('student_verifications')
        .select('id,user_id,student_number,department,level,status,created_at,updated_at,verified_at'),
      supabase
        .from('elections')
        .select('id,title,academic_session,status,voting_starts_at,voting_ends_at,created_at,updated_at')
        .order('voting_starts_at', { ascending: true }),
      supabase
        .from('positions')
        .select('id,election_id,is_active'),
      supabase
        .from('candidates')
        .select('id,election_id,position_id,user_id,display_name,status,submitted_at,approved_at,created_at,elections(id,title),positions(id,title)')
        .order('submitted_at', { ascending: false, nullsFirst: false })
        .order('created_at', { ascending: false }),
      supabase
        .from('votes')
        .select('id,election_id,position_id,candidate_id,voter_id,cast_at'),
      supabase
        .from('result_snapshots')
        .select('id,election_id,is_published,published_at,total_votes,generated_at'),
      supabase
        .from('audit_logs')
        .select('id,actor_id,action,entity_type,entity_id,election_id,metadata,created_at')
        .order('created_at', { ascending: false })
        .limit(8),
    ]);

    const profiles = assertNoError(profilesResponse, 'Admin dashboard profiles query') || [];
    const roles = assertNoError(rolesResponse, 'Admin dashboard roles query') || [];
    const verifications = assertNoError(verificationsResponse, 'Admin dashboard verifications query') || [];
    const elections = assertNoError(electionsResponse, 'Admin dashboard elections query') || [];
    const positions = assertNoError(positionsResponse, 'Admin dashboard positions query') || [];
    const candidates = assertNoError(candidatesResponse, 'Admin dashboard candidates query') || [];
    const votes = assertNoError(votesResponse, 'Admin dashboard votes query') || [];
    const resultSnapshots = assertNoError(resultSnapshotsResponse, 'Admin dashboard result snapshots query') || [];
    const auditLogs = assertNoError(auditLogsResponse, 'Admin dashboard audit logs query') || [];

    const now = new Date();
    const profileById = new Map(profiles.map((profile) => [profile.id, profile]));
    const roleMap = buildRoleMap(profiles, roles);
    const studentProfiles = profiles.filter((profile) => isStudent(profile, roleMap));
    const verificationsByUserId = new Map(verifications.map((verification) => [verification.user_id, verification]));
    const positionsByElection = groupBy(positions, 'election_id');
    const votesByElection = groupBy(votes, 'election_id');
    const activeElections = elections.filter((election) => isActiveElection(election, now));
    const upcomingElections = elections.filter((election) => isUpcomingElection(election, now));
    const completedElections = elections.filter((election) => isCompletedElection(election, now));
    const pendingCandidates = candidates.filter((candidate) => ['submitted', 'under_review'].includes(candidate.status));
    const approvedCandidates = candidates.filter((candidate) => candidate.status === 'approved');
    const pendingVerifications = verifications.filter((verification) => verification.status === 'pending');
    const verifiedStudents = studentProfiles.filter((profile) => {
      const verification = verificationsByUserId.get(profile.id);
      return verification?.status === 'verified' || profile.verification_status === 'verified';
    });

    return {
      auditActivity: auditLogs.map((log) => mapAuditLog(log, profileById.get(log.actor_id))),
      candidateQueue: pendingCandidates.slice(0, 5).map(mapCandidateQueue),
      electionTable: [...activeElections, ...upcomingElections]
        .sort((a, b) => new Date(a.voting_starts_at) - new Date(b.voting_starts_at))
        .slice(0, 6)
        .map((election) => mapElectionRow(election, { positionsByElection, votesByElection })),
      resultSnapshots,
      statistics: {
        activeElections: activeElections.length,
        approvedCandidates: approvedCandidates.length,
        averageTurnout: buildTurnout({
          elections,
          positionsByElection,
          verifiedStudentsCount: verifiedStudents.length,
          votesByElection,
        }),
        completedElections: completedElections.length,
        pendingCandidates: pendingCandidates.length,
        pendingVerifications: pendingVerifications.length,
        publishedResults: resultSnapshots.filter((snapshot) => snapshot.is_published).length,
        totalCandidates: candidates.length,
        totalStudents: studentProfiles.length,
        totalVotesCast: votes.length,
        upcomingElections: upcomingElections.length,
        verifiedStudents: verifiedStudents.length,
      },
      verificationQueue: pendingVerifications
        .sort((a, b) => new Date(b.updated_at || b.created_at || 0) - new Date(a.updated_at || a.created_at || 0))
        .slice(0, 5)
        .map((verification) => mapVerificationQueue(verification, profileById.get(verification.user_id))),
    };
  },
};
