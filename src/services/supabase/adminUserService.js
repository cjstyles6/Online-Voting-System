import { requireSupabaseClient } from '@/lib/supabaseClient.js';

const roleLabels = {
  admin: 'Admin',
  candidate: 'Candidate',
  student: 'Student',
};

const verificationLabels = {
  pending: 'Pending',
  rejected: 'Rejected',
  suspended: 'Suspended',
  verified: 'Verified',
};

function assertNoError(response, label) {
  if (response.error) {
    response.error.message = `${label}: ${response.error.message}`;
    throw response.error;
  }

  return response.data;
}

function assertOptionalNoError(response, label) {
  if (response.error) {
    console.warn(`${label}: ${response.error.message}`);
    return null;
  }

  return response.data;
}

function compact(items) {
  return items.filter(Boolean);
}

function labelRole(role) {
  return roleLabels[role] || role;
}

function labelVerification(status) {
  return verificationLabels[status] || 'Pending';
}

function normalizeRole(role) {
  return String(role || '').trim().toLowerCase();
}

function normalizeVerification(status) {
  return String(status || '').trim().toLowerCase();
}

function fullNameFromProfile(profile) {
  const fullName = [profile?.first_name, profile?.last_name].filter(Boolean).join(' ').trim();
  return fullName || profile?.email?.split('@')[0] || 'User';
}

function countBy(items, key) {
  return items.reduce((counts, item) => {
    const countKey = item[key];
    counts[countKey] = (counts[countKey] || 0) + 1;
    return counts;
  }, {});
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
    throw new Error('No authenticated Supabase user is available for user administration.');
  }

  if (expectedUserId && expectedUserId !== user.id) {
    throw new Error('Authenticated user changed before the users request completed.');
  }

  return user;
}

function mapAuditLog(log) {
  return {
    action: log.action,
    actorId: log.actor_id,
    afterData: log.after_data,
    beforeData: log.before_data,
    createdAt: log.created_at,
    entityId: log.entity_id,
    entityType: log.entity_type,
    id: log.id,
    metadata: log.metadata || {},
  };
}

function mapCandidateApplication(candidate) {
  return {
    approvedAt: candidate.approved_at,
    election: candidate.elections?.title || 'Unassigned election',
    electionId: candidate.election_id,
    id: candidate.id,
    position: candidate.positions?.title || 'Unassigned position',
    positionId: candidate.position_id,
    rejectionReason: candidate.rejection_reason,
    status: labelCandidateStatus(candidate.status),
    submittedAt: candidate.submitted_at,
  };
}

function labelCandidateStatus(status = 'draft') {
  return String(status)
    .split('_')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ') || 'Draft';
}

function mapUser(profile, context = {}) {
  const roles = context.rolesByUserId.get(profile.id) || [];
  const activeRoles = roles.filter((role) => role.is_active);
  const roleNames = [...new Set(compact([profile.primary_role, ...activeRoles.map((role) => role.role)]))];
  const verification = context.verificationsByUserId.get(profile.id);
  const adminProfile = context.adminProfilesByUserId.get(profile.id);
  const candidateApplications = context.candidatesByUserId.get(profile.id) || [];
  const latestCandidate = candidateApplications[0];
  const votes = context.votesByUserId.get(profile.id) || [];
  const auditActivity = context.auditLogsByActorId.get(profile.id) || [];
  const verificationStatus = labelVerification(verification?.status || profile.verification_status);
  const accountStatus = profile.is_active ? 'Active' : 'Suspended';

  return {
    accountStatus,
    activity: auditActivity.length
      ? auditActivity.map((log) => `${log.action} / ${new Date(log.created_at).toLocaleDateString()}`)
      : ['No recent account activity available'],
    adminProfile,
    adminTitle: adminProfile?.title || (roleNames.includes('admin') ? 'Administrator' : ''),
    applicationHistory: candidateApplications.length
      ? candidateApplications.map((candidate) => `${labelCandidateStatus(candidate.status)} for ${candidate.positions?.title || 'position'} in ${candidate.elections?.title || 'election'}`)
      : [],
    candidateApplications: candidateApplications.map(mapCandidateApplication),
    candidateApprovalStatus: latestCandidate ? labelCandidateStatus(latestCandidate.status) : null,
    candidateApplicationsCount: candidateApplications.length,
    candidateProfileId: latestCandidate?.id || null,
    createdAt: profile.created_at,
    department: verification?.department || profile.metadata?.department || adminProfile?.title || 'Not available',
    electionContested: latestCandidate?.elections?.title || null,
    email: profile.email,
    faculty: verification?.faculty || '',
    fullName: fullNameFromProfile(profile),
    id: profile.id,
    lastActive: profile.last_seen_at || profile.updated_at || profile.created_at,
    lastSeenAt: profile.last_seen_at,
    level: verification?.level || profile.metadata?.level || '',
    matricNumber: verification?.student_number || '',
    permissions: adminProfile?.permissions || {},
    phone: profile.phone,
    positionContested: latestCandidate?.positions?.title || null,
    profile,
    roles: roleNames.map(labelRole),
    rolesCount: roleNames.length,
    rolesDetailed: roles,
    verification,
    verificationNote: verification?.rejection_reason || '',
    verificationStatus,
    votesCast: votes.length,
    electionsParticipated: new Set(votes.map((vote) => vote.election_id)).size,
    votingParticipation: votes.length
      ? `Voted ${votes.length} time${votes.length === 1 ? '' : 's'} across ${new Set(votes.map((vote) => vote.election_id)).size} election${new Set(votes.map((vote) => vote.election_id)).size === 1 ? '' : 's'}`
      : 'No completed participation yet',
  };
}

function buildStatistics(users) {
  return {
    activeUsers: users.filter((user) => user.accountStatus === 'Active').length,
    pendingVerifications: users.filter((user) => user.verificationStatus === 'Pending').length,
    suspendedUsers: users.filter((user) => user.accountStatus === 'Suspended' || user.verificationStatus === 'Suspended').length,
    totalAdmins: users.filter((user) => user.roles.includes('Admin')).length,
    totalCandidates: users.filter((user) => user.roles.includes('Candidate')).length,
    totalStudents: users.filter((user) => user.roles.includes('Student')).length,
    totalUsers: users.length,
    verifiedStudents: users.filter((user) => user.roles.includes('Student') && user.verificationStatus === 'Verified').length,
  };
}

function buildFilters(users) {
  return {
    departments: [...new Set(users.map((user) => user.department).filter(Boolean).filter((item) => item !== 'Not available'))].sort(),
    levels: [...new Set(users.map((user) => user.level).filter(Boolean))].sort(),
  };
}

function applyUserFilters(users, filters = {}) {
  const search = (filters.search || '').trim().toLowerCase();
  const department = filters.department || 'All';
  const level = filters.level || 'All';
  const verification = filters.verification || 'All';
  const account = filters.account || 'All';
  const role = filters.role || 'all';

  return users.filter((user) => {
    const matchesRole = role === 'all' || user.roles.includes(labelRole(role));
    const matchesSearch =
      !search ||
      user.fullName.toLowerCase().includes(search) ||
      user.email.toLowerCase().includes(search) ||
      user.department.toLowerCase().includes(search) ||
      user.matricNumber.toLowerCase().includes(search);
    const matchesDepartment = department === 'All' || user.department === department;
    const matchesLevel = level === 'All' || user.level === level;
    const matchesVerification = verification === 'All' || user.verificationStatus === verification;
    const matchesAccount = account === 'All' || user.accountStatus === account;

    return matchesRole && matchesSearch && matchesDepartment && matchesLevel && matchesVerification && matchesAccount;
  });
}

async function createAuditLog(supabase, { action, afterData, beforeData, entityId, metadata, userId }) {
  const response = await supabase.from('audit_logs').insert({
    actor_id: userId,
    action,
    entity_type: 'user',
    entity_id: entityId,
    before_data: beforeData || null,
    after_data: afterData || null,
    metadata: metadata || {},
  });

  assertOptionalNoError(response, 'User audit log insert');
}

async function fetchUserContext(supabase, userIds = []) {
  const [
    rolesResponse,
    verificationsResponse,
    adminProfilesResponse,
    candidatesResponse,
    votesResponse,
    auditResponse,
  ] = await Promise.all([
    userIds.length ? supabase.from('user_roles').select('*').in('user_id', userIds) : { data: [] },
    userIds.length ? supabase.from('student_verifications').select('*').in('user_id', userIds) : { data: [] },
    userIds.length ? supabase.from('admin_profiles').select('*').in('user_id', userIds) : { data: [] },
    userIds.length
      ? supabase
          .from('candidates')
          .select('id,election_id,position_id,user_id,status,submitted_at,approved_at,rejection_reason,elections(id,title),positions(id,title)')
          .in('user_id', userIds)
          .order('created_at', { ascending: false })
      : { data: [] },
    userIds.length ? supabase.from('votes').select('id,election_id,position_id,voter_id,cast_at').in('voter_id', userIds) : { data: [] },
    userIds.length
      ? supabase
          .from('audit_logs')
          .select('id,actor_id,action,entity_type,entity_id,election_id,before_data,after_data,metadata,created_at')
          .or(`actor_id.in.(${userIds.join(',')}),entity_id.in.(${userIds.join(',')})`)
          .order('created_at', { ascending: false })
          .limit(100)
      : { data: [] },
  ]);

  const roles = assertNoError(rolesResponse, 'Admin user roles query') || [];
  const verifications = assertNoError(verificationsResponse, 'Admin student verifications query') || [];
  const adminProfiles = assertNoError(adminProfilesResponse, 'Admin profiles query') || [];
  const candidates = assertNoError(candidatesResponse, 'Admin user candidates query') || [];
  const votes = assertNoError(votesResponse, 'Admin user votes query') || [];
  const auditLogs = assertNoError(auditResponse, 'Admin user audit query') || [];

  return {
    adminProfilesByUserId: new Map(adminProfiles.map((adminProfile) => [adminProfile.user_id, adminProfile])),
    auditLogs,
    auditLogsByActorId: groupBy(auditLogs, 'actor_id'),
    candidatesByUserId: groupBy(candidates, 'user_id'),
    rolesByUserId: groupBy(roles, 'user_id'),
    verificationsByUserId: new Map(verifications.map((verification) => [verification.user_id, verification])),
    votesByUserId: groupBy(votes, 'voter_id'),
  };
}

function groupBy(items, key) {
  return items.reduce((groups, item) => {
    const groupKey = item[key];
    const current = groups.get(groupKey) || [];
    groups.set(groupKey, [...current, item]);
    return groups;
  }, new Map());
}

async function fetchProfiles(supabase, userId) {
  let query = supabase
    .from('profiles')
    .select('id,email,first_name,last_name,phone,avatar_path,primary_role,verification_status,is_active,last_seen_at,metadata,created_at,updated_at')
    .order('created_at', { ascending: false });

  if (userId) {
    query = query.eq('id', userId).limit(1);
  }

  return assertNoError(await query, 'Admin profiles list query') || [];
}

async function buildUsers(supabase, profiles) {
  const context = await fetchUserContext(
    supabase,
    profiles.map((profile) => profile.id),
  );
  const users = profiles.map((profile) => mapUser(profile, context));

  return { context, users };
}

async function getVerificationForUser(supabase, userId) {
  return assertNoError(
    await supabase.from('student_verifications').select('*').eq('user_id', userId).maybeSingle(),
    'Student verification lookup',
  );
}

export const adminUserService = {
  async getAdminUsers({ expectedUserId, filters = {} } = {}) {
    const supabase = requireSupabaseClient();
    await getAuthenticatedUser(supabase, expectedUserId);
    const profiles = await fetchProfiles(supabase);
    const { users } = await buildUsers(supabase, profiles);

    return {
      filters: buildFilters(users),
      statistics: buildStatistics(users),
      users: applyUserFilters(users, filters),
    };
  },

  async getAdminUserDetails(userId, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    await getAuthenticatedUser(supabase, expectedUserId);
    const profiles = await fetchProfiles(supabase, userId);

    if (!profiles.length) {
      return null;
    }

    const { context, users } = await buildUsers(supabase, profiles);
    const user = users[0];
    const relatedAudit = context.auditLogs
      .filter((log) => log.actor_id === userId || log.entity_id === userId)
      .slice(0, 10)
      .map(mapAuditLog);

    return {
      adminProfile: user.adminProfile,
      auditActivity: relatedAudit,
      candidateApplications: user.candidateApplications,
      roles: user.rolesDetailed,
      statistics: {
        candidateApplicationsCount: user.candidateApplicationsCount,
        electionsParticipated: user.electionsParticipated,
        rolesCount: user.rolesCount,
        votesCast: user.votesCast,
      },
      user,
      verification: user.verification,
    };
  },

  async verifyStudent(userId, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    const admin = await getAuthenticatedUser(supabase, expectedUserId);
    const before = await getVerificationForUser(supabase, userId);
    const now = new Date().toISOString();

    const verification = assertNoError(
      await supabase
        .from('student_verifications')
        .update({
          rejection_reason: null,
          status: 'verified',
          verified_at: now,
          verified_by: admin.id,
        })
        .eq('user_id', userId)
        .select('*')
        .single(),
      'Verify student',
    );

    assertNoError(
      await supabase.from('profiles').update({ is_active: true, verification_status: 'verified' }).eq('id', userId),
      'Update verified student profile',
    );
    await createAuditLog(supabase, {
      action: 'student.verified',
      afterData: verification,
      beforeData: before,
      entityId: userId,
      metadata: { verification_id: verification.id },
      userId: admin.id,
    });

    return this.getAdminUserDetails(userId, { expectedUserId: admin.id });
  },

  async rejectStudentVerification(userId, reason, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    const admin = await getAuthenticatedUser(supabase, expectedUserId);
    const before = await getVerificationForUser(supabase, userId);

    const verification = assertNoError(
      await supabase
        .from('student_verifications')
        .update({
          rejection_reason: reason,
          status: 'rejected',
          verified_at: null,
          verified_by: null,
        })
        .eq('user_id', userId)
        .select('*')
        .single(),
      'Reject student verification',
    );

    assertNoError(
      await supabase.from('profiles').update({ verification_status: 'rejected' }).eq('id', userId),
      'Update rejected student profile',
    );
    await createAuditLog(supabase, {
      action: 'student.rejected',
      afterData: verification,
      beforeData: before,
      entityId: userId,
      metadata: { reason, verification_id: verification.id },
      userId: admin.id,
    });

    return this.getAdminUserDetails(userId, { expectedUserId: admin.id });
  },

  async suspendUser(userId, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    await getAuthenticatedUser(supabase, expectedUserId);

    assertNoError(
      await supabase.from('profiles').update({ is_active: false, verification_status: 'suspended' }).eq('id', userId),
      'Suspend user profile',
    );
    assertOptionalNoError(
      await supabase.from('student_verifications').update({ status: 'suspended' }).eq('user_id', userId),
      'Suspend student verification',
    );

    return this.getAdminUserDetails(userId, { expectedUserId });
  },

  async reactivateUser(userId, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    await getAuthenticatedUser(supabase, expectedUserId);
    const verification = await getVerificationForUser(supabase, userId);
    const restoredStatus = verification?.status && verification.status !== 'suspended' ? verification.status : 'pending';

    assertNoError(
      await supabase.from('profiles').update({ is_active: true, verification_status: restoredStatus }).eq('id', userId),
      'Reactivate user profile',
    );

    return this.getAdminUserDetails(userId, { expectedUserId });
  },
};
