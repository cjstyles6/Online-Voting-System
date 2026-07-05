import { Award, ShieldCheck, UserCheck, Vote } from 'lucide-react';
import { ROUTES } from '@/constants/routes.js';
import { requireSupabaseClient } from '@/lib/supabaseClient.js';

function assertNoError(response, label, { optional = false } = {}) {
  if (response.error) {
    if (optional) {
      return [];
    }

    response.error.message = `${label}: ${response.error.message}`;
    throw response.error;
  }

  return response.data;
}

function titleCaseStatus(status = '') {
  return status
    .split('_')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ') || 'Pending';
}

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || 'ST';
}

function formatDateLabel(value) {
  if (!value) {
    return 'Not recorded';
  }

  return new Intl.DateTimeFormat('en-NG', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value));
}

function getAvatarUrl(supabase, avatarPath) {
  if (!avatarPath) {
    return null;
  }

  if (/^https?:\/\//i.test(avatarPath)) {
    return avatarPath;
  }

  const { data } = supabase.storage.from('avatars').getPublicUrl(avatarPath);
  return data?.publicUrl || null;
}

function getFullName(profile, user) {
  const fullName = [profile?.first_name, profile?.last_name].filter(Boolean).join(' ').trim();
  return fullName || user?.email?.split('@')[0] || 'Account profile';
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
    throw new Error('Please sign in before loading your profile.');
  }

  if (expectedUserId && expectedUserId !== user.id) {
    throw new Error('Authenticated user changed before the profile request completed.');
  }

  return user;
}

function mapCandidateApplication(candidates) {
  const candidate = candidates[0];

  if (!candidate) {
    return null;
  }

  return {
    approvedAt: candidate.approved_at,
    electionId: candidate.election_id,
    id: candidate.id,
    isApproved: candidate.status === 'approved',
    rejectionReason: candidate.rejection_reason,
    status: candidate.status,
    statusLabel: titleCaseStatus(candidate.status),
    submittedAt: candidate.submitted_at,
  };
}

function buildActivity({ auditLogs, candidateApplication, profile, verification, votes }) {
  if (auditLogs.length) {
    return auditLogs.map((log) => ({
      description: `${titleCaseStatus(String(log.action).replaceAll('.', ' '))} recorded for ${log.entity_type}.`,
      icon: ShieldCheck,
      id: log.id,
      time: formatDateLabel(log.created_at),
      title: titleCaseStatus(String(log.action).replaceAll('.', ' ')),
    }));
  }

  return [
    profile?.created_at && {
      description: 'Your student account was created.',
      icon: UserCheck,
      id: 'profile-created',
      time: formatDateLabel(profile.created_at),
      title: 'Profile created',
    },
    verification && {
      description: verification.rejection_reason || `Verification is ${titleCaseStatus(verification.status)}.`,
      icon: ShieldCheck,
      id: 'verification-status',
      time: formatDateLabel(verification.verified_at || verification.updated_at || verification.created_at),
      title: `Verification ${titleCaseStatus(verification.status)}`,
    },
    votes.length > 0 && {
      description: `${votes.length} vote${votes.length === 1 ? '' : 's'} recorded for your account.`,
      icon: Vote,
      id: 'votes-cast',
      time: formatDateLabel(votes[0].cast_at),
      title: 'Votes cast',
    },
    candidateApplication && {
      description: candidateApplication.rejectionReason || `Candidate application is ${candidateApplication.statusLabel}.`,
      icon: Award,
      id: 'candidate-application',
      time: formatDateLabel(candidateApplication.approvedAt || candidateApplication.submittedAt),
      title: `Candidate application ${candidateApplication.statusLabel}`,
    },
  ].filter(Boolean);
}

function getProfileCompletion(profile, verification) {
  const fields = [
    profile?.first_name,
    profile?.last_name,
    profile?.phone,
    profile?.avatar_path,
    verification?.student_number,
    verification?.faculty,
    verification?.department,
    verification?.level,
    verification?.academic_session,
  ];

  return Math.round((fields.filter(Boolean).length / fields.length) * 100);
}

function mapProfileData({ activeElections, auditLogs, candidates, profile, roles, supabase, user, verification, votes }) {
  const fullName = getFullName(profile, user);
  const candidateApplication = mapCandidateApplication(candidates);
  const participatedElectionCount = new Set(votes.map((vote) => vote.election_id)).size;
  const approvedCandidate = candidates.find((candidate) => candidate.status === 'approved');
  const rolesList = roles.map((role) => role.role);

  return {
    activity: buildActivity({ auditLogs, candidateApplication, profile, verification, votes }),
    candidateAccess: {
      actionLabel: approvedCandidate || rolesList.includes('candidate') ? 'Open Candidate Dashboard' : 'Apply as Candidate',
      actionRoute: approvedCandidate || rolesList.includes('candidate') ? ROUTES.candidate.dashboard : ROUTES.student.applyCandidate,
      application: candidateApplication,
      hasCandidateAccess: Boolean(approvedCandidate || rolesList.includes('candidate')),
    },
    editableProfile: {
      avatarPath: profile?.avatar_path || '',
      firstName: profile?.first_name || '',
      lastName: profile?.last_name || '',
      metadata: profile?.metadata || {},
      phone: profile?.phone || '',
    },
    profile: {
      accountStatus: profile?.is_active ? 'Active' : 'Inactive',
      avatarInitials: getInitials(fullName),
      avatarPath: profile?.avatar_path || '',
      avatarUrl: getAvatarUrl(supabase, profile?.avatar_path),
      createdAt: profile?.created_at,
      createdLabel: formatDateLabel(profile?.created_at),
      email: profile?.email || user.email || '',
      firstName: profile?.first_name || '',
      fullName,
      lastName: profile?.last_name || '',
      lastSeenAt: profile?.last_seen_at,
      lastSeenLabel: formatDateLabel(profile?.last_seen_at),
      metadata: profile?.metadata || {},
      phone: profile?.phone || '',
      roles: rolesList,
      verificationStatus: titleCaseStatus(verification?.status || profile?.verification_status || 'pending'),
    },
    statistics: {
      activeElectionsAvailable: activeElections.length,
      approvedCandidateStatus: approvedCandidate ? 'Approved' : 'Not approved',
      candidateApplicationStatus: candidateApplication?.statusLabel || 'No application',
      participatedElections: participatedElectionCount,
      profileCompletion: getProfileCompletion(profile, verification),
      totalVotesCast: votes.length,
    },
    verification: verification
      ? {
          academicSession: verification.academic_session || 'Pending',
          department: verification.department || 'Pending',
          faculty: verification.faculty || 'Pending',
          level: verification.level || 'Pending',
          rejectionReason: verification.rejection_reason,
          status: verification.status,
          statusLabel: titleCaseStatus(verification.status),
          studentNumber: verification.student_number,
          verifiedAt: verification.verified_at,
          verifiedLabel: formatDateLabel(verification.verified_at),
        }
      : null,
  };
}

export const profileService = {
  async getStudentProfile({ expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    const user = await getAuthenticatedUser(supabase, expectedUserId);
    const nowIso = new Date().toISOString();

    const [
      profileResponse,
      verificationResponse,
      rolesResponse,
      votesResponse,
      electionsResponse,
      candidatesResponse,
      auditResponse,
    ] = await Promise.all([
      supabase
        .from('profiles')
        .select('id,email,first_name,last_name,phone,avatar_path,primary_role,verification_status,is_active,last_seen_at,metadata,created_at,updated_at')
        .eq('id', user.id)
        .maybeSingle(),
      supabase
        .from('student_verifications')
        .select('student_number,faculty,department,level,academic_session,status,rejection_reason,verified_at,created_at,updated_at')
        .eq('user_id', user.id)
        .maybeSingle(),
      supabase
        .from('user_roles')
        .select('role,is_active,assigned_at')
        .eq('user_id', user.id)
        .eq('is_active', true),
      supabase
        .from('votes')
        .select('id,election_id,position_id,cast_at')
        .eq('voter_id', user.id)
        .order('cast_at', { ascending: false }),
      supabase
        .from('elections')
        .select('id,title,status,voting_starts_at,voting_ends_at')
        .eq('status', 'active')
        .lte('voting_starts_at', nowIso)
        .gte('voting_ends_at', nowIso),
      supabase
        .from('candidates')
        .select('id,election_id,position_id,status,submitted_at,approved_at,rejection_reason,updated_at')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false, nullsFirst: false }),
      supabase
        .from('audit_logs')
        .select('id,action,entity_type,created_at')
        .eq('actor_id', user.id)
        .order('created_at', { ascending: false })
        .limit(5),
    ]);

    const profile = assertNoError(profileResponse, 'Student profile query');
    const verification = assertNoError(verificationResponse, 'Student verification query');
    const roles = assertNoError(rolesResponse, 'Student role query') || [];
    const votes = assertNoError(votesResponse, 'Student vote statistics query') || [];
    const activeElections = assertNoError(electionsResponse, 'Student active election statistics query') || [];
    const candidates = assertNoError(candidatesResponse, 'Student candidate status query') || [];
    const auditLogs = assertNoError(auditResponse, 'Student audit activity query', { optional: true }) || [];

    return mapProfileData({
      activeElections,
      auditLogs,
      candidates,
      profile,
      roles,
      supabase,
      user,
      verification,
      votes,
    });
  },

  async updateStudentProfile(payload, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    const user = await getAuthenticatedUser(supabase, expectedUserId);
    const currentProfile = assertNoError(
      await supabase
        .from('profiles')
        .select('metadata')
        .eq('id', user.id)
        .maybeSingle(),
      'Current profile metadata query',
    );

    const updatedProfile = assertNoError(
      await supabase
        .from('profiles')
        .update({
          avatar_path: payload.avatarPath || null,
          first_name: payload.firstName,
          last_name: payload.lastName,
          metadata: {
            ...(currentProfile?.metadata || {}),
            ...(payload.metadata || {}),
          },
          phone: payload.phone || null,
        })
        .eq('id', user.id)
        .select('id,email,first_name,last_name,phone,avatar_path,metadata,updated_at')
        .single(),
      'Student profile update',
    );

    return updatedProfile;
  },
};
