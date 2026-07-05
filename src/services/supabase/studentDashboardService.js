import {
  Award,
  Bell,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  FileText,
  ShieldCheck,
  UserCheck,
  Vote,
} from 'lucide-react';
import { requireSupabaseClient } from '@/lib/supabaseClient.js';

const visibleElectionStatuses = ['active', 'scheduled', 'paused', 'completed', 'archived', 'cancelled'];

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

function titleCaseStatus(status) {
  if (!status) {
    return 'None';
  }

  return status
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function formatDateLabel(value) {
  if (!value) {
    return 'Recently';
  }

  return new Intl.DateTimeFormat('en-NG', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
}

function getFullName(profile, user) {
  const fullName = [profile?.first_name, profile?.last_name].filter(Boolean).join(' ').trim();
  return fullName || user?.email?.split('@')[0] || 'Account profile';
}

function getInitials(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || 'ST';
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

function normalizeStudentProfile({ profile, roles, supabase, user, verification }) {
  const fullName = getFullName(profile, user);
  const verificationStatus = titleCaseStatus(verification?.status || profile?.verification_status || 'pending');

  return {
    avatarInitials: getInitials(fullName),
    avatarUrl: getAvatarUrl(supabase, profile?.avatar_path),
    candidateApplication: null,
    department: verification?.department || profile?.metadata?.department || 'Department pending',
    email: profile?.email || user?.email || 'Email unavailable',
    faculty: verification?.faculty || profile?.metadata?.faculty || null,
    fullName,
    level: verification?.level || profile?.metadata?.level || 'Level pending',
    matricNumber: verification?.student_number || profile?.metadata?.matric_number || 'Student number pending',
    roles,
    verificationStatus,
  };
}

function isActiveElection(election, now) {
  const startsAt = new Date(election.voting_starts_at);
  const endsAt = new Date(election.voting_ends_at);
  return election.status === 'active' && startsAt <= now && endsAt >= now;
}

function isUpcomingElection(election, now) {
  return election.status === 'scheduled' || new Date(election.voting_starts_at) > now;
}

function getVotingStatus(votesCast, totalPositions) {
  if (!totalPositions || votesCast === 0) {
    return 'Not Started';
  }

  if (votesCast >= totalPositions) {
    return 'Completed';
  }

  return 'In Progress';
}

function mapElectionPreview({ election, positionsByElection, votesByElection, status }) {
  const positions = positionsByElection.get(election.id) || [];
  const votes = votesByElection.get(election.id) || [];

  return {
    academicSession: election.academic_session || 'Current',
    createdAt: election.created_at,
    description: election.description || 'Election details will appear here when published.',
    endsAt: election.voting_ends_at,
    id: election.id,
    positions: positions.length,
    status,
    subtitle: election.academic_session
      ? `${election.academic_session} academic session`
      : election.description || 'Published student election',
    title: election.title,
    votesCast: votes.length,
    votingEndsAt: election.voting_ends_at,
    votingStartsAt: election.voting_starts_at,
    votingStatus: getVotingStatus(votes.length, positions.length),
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

function getCandidateApplication(candidates) {
  const candidate = candidates[0];

  if (!candidate) {
    return null;
  }

  return {
    id: candidate.id,
    positionId: candidate.position_id,
    electionId: candidate.election_id,
    status: candidate.status,
    displayName: candidate.display_name,
    submittedAt: candidate.submitted_at,
    approvedAt: candidate.approved_at,
    rejectionReason: candidate.rejection_reason,
  };
}

function createDashboardStats({ activeElections, candidateApplication, completedElections, upcomingElections, votes }) {
  return [
    {
      id: 'active-elections',
      label: 'Active Elections',
      value: activeElections.length,
      helper: 'Open for verified voters',
      icon: Vote,
      tone: 'blue',
    },
    {
      id: 'upcoming-elections',
      label: 'Upcoming Elections',
      value: upcomingElections.length,
      helper: 'Scheduled voting windows',
      icon: CalendarClock,
      tone: 'amber',
    },
    {
      id: 'completed-elections',
      label: 'Completed Elections',
      value: completedElections.length,
      helper: 'Closed or published cycles',
      icon: CheckCircle2,
      tone: 'slate',
    },
    {
      id: 'votes-cast',
      label: 'Votes Cast',
      value: votes.length,
      helper: 'By your verified account',
      icon: ClipboardCheck,
      tone: 'emerald',
    },
    {
      id: 'candidate-application',
      label: 'Candidate Application',
      value: candidateApplication ? titleCaseStatus(candidateApplication.status) : 'None',
      helper: candidateApplication ? 'Current application status' : 'No application found',
      icon: Award,
      tone: 'violet',
    },
  ];
}

function createParticipationStatus(activeElectionPreviews) {
  const totalPositions = activeElectionPreviews.reduce((sum, election) => sum + election.positions, 0);
  const completedPositions = activeElectionPreviews.reduce((sum, election) => sum + election.votesCast, 0);
  const progress = totalPositions ? Math.min(100, Math.round((completedPositions / totalPositions) * 100)) : 0;

  return {
    completedPositions,
    progress,
    summary: totalPositions
      ? 'Your voting progress is calculated from active election positions and submitted votes.'
      : 'No active voting window is currently available for your account.',
    title:
      progress === 100
        ? 'Election Participation Completed'
        : progress > 0
          ? 'Election Participation In Progress'
          : 'Election Participation',
    totalPositions,
  };
}

function mapAuditActivity(auditLogs) {
  return auditLogs.map((log) => ({
    description: `${titleCaseStatus(log.action.replaceAll('.', ' '))} recorded for ${log.entity_type}.`,
    icon: ShieldCheck,
    id: log.id,
    time: formatDateLabel(log.created_at),
    title: titleCaseStatus(log.action.replaceAll('.', ' ')),
  }));
}

function createDerivedActivity({ candidateApplication, profile, verification, votes }) {
  return compact([
    profile?.created_at && {
      id: 'activity-account-created',
      title: 'Account created',
      description: 'Your student account profile was created in Supabase.',
      time: formatDateLabel(profile.created_at),
      icon: UserCheck,
    },
    verification && {
      id: 'activity-verification',
      title: `Verification ${titleCaseStatus(verification.status)}`,
      description: verification.rejection_reason || `Student verification status is ${titleCaseStatus(verification.status)}.`,
      time: formatDateLabel(verification.verified_at || verification.updated_at || verification.created_at),
      icon: ShieldCheck,
    },
    candidateApplication && {
      id: 'activity-candidate-application',
      title: `Candidate application ${titleCaseStatus(candidateApplication.status)}`,
      description: candidateApplication.rejectionReason || 'Your candidate application status is synced from Supabase.',
      time: formatDateLabel(candidateApplication.approvedAt || candidateApplication.submittedAt || new Date().toISOString()),
      icon: Award,
    },
    votes.length > 0 && {
      id: 'activity-votes-cast',
      title: 'Votes cast',
      description: `${votes.length} vote${votes.length === 1 ? '' : 's'} recorded for your account.`,
      time: formatDateLabel(votes[0].cast_at),
      icon: Vote,
    },
  ]);
}

function createReminders({ activeElectionPreviews, upcomingElections }) {
  return compact([
    activeElectionPreviews[0] && {
      id: 'reminder-active-election',
      title: `${activeElectionPreviews[0].title} is open`,
      description: `${activeElectionPreviews[0].votingStatus}. Complete any remaining positions before voting closes.`,
      time: 'Active now',
      icon: Clock3,
    },
    upcomingElections[0] && {
      id: 'reminder-upcoming-election',
      title: `${upcomingElections[0].title} is scheduled`,
      description: 'Review the voting window and candidate list before voting begins.',
      time: 'Upcoming',
      icon: FileText,
    },
  ]);
}

function createNotifications({ activeElectionPreviews, candidateApplication, studentProfile, upcomingElections }) {
  return compact([
    activeElectionPreviews[0] && {
      id: 'notice-active-election',
      title: 'Active election available',
      message: `${activeElectionPreviews[0].title} is open for voting.`,
      category: 'Election',
      unread: true,
      icon: Vote,
    },
    upcomingElections[0] && {
      id: 'notice-upcoming-election',
      title: 'Upcoming election reminder',
      message: `${upcomingElections[0].title} is scheduled for a future voting window.`,
      category: 'Reminder',
      unread: false,
      icon: Bell,
    },
    studentProfile.verificationStatus !== 'Verified' && {
      id: 'notice-verification',
      title: 'Verification pending',
      message: 'Your student verification must be completed before voting access is fully available.',
      category: 'Account',
      unread: true,
      icon: ShieldCheck,
    },
    candidateApplication && {
      id: 'notice-candidate-application',
      title: 'Candidate application status',
      message: `Your candidate application is ${titleCaseStatus(candidateApplication.status)}.`,
      category: 'Candidate',
      unread: candidateApplication.status !== 'approved',
      icon: Award,
    },
    activeElectionPreviews.some((election) => election.votingStatus === 'In Progress' || election.votingStatus === 'Not Started') && {
      id: 'notice-voting-incomplete',
      title: 'Voting incomplete',
      message: 'You still have active election positions that are not fully completed.',
      category: 'Voting',
      unread: true,
      icon: ClipboardCheck,
    },
  ]);
}

function createParticipationTrend(votes) {
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setHours(0, 0, 0, 0);
    date.setDate(today.getDate() - (6 - index));

    return {
      count: 0,
      date,
      id: date.toISOString().slice(0, 10),
      label: new Intl.DateTimeFormat('en-NG', { month: 'short', day: 'numeric' }).format(date),
    };
  });
  const countsByDay = new Map(days.map((day) => [day.id, day]));

  votes.forEach((vote) => {
    if (!vote.cast_at) {
      return;
    }

    const dayKey = new Date(vote.cast_at).toISOString().slice(0, 10);
    const day = countsByDay.get(dayKey);

    if (day) {
      day.count += 1;
    }
  });

  const maxCount = Math.max(...days.map((day) => day.count), 1);

  return days.map(({ count, id, label }) => ({
    count,
    height: count ? Math.max(12, Math.round((count / maxCount) * 100)) : 0,
    id,
    label,
  }));
}

function buildDashboardData({
  auditLogs,
  candidateRows,
  elections,
  positions,
  profile,
  roles,
  supabase,
  user,
  verification,
  votes,
}) {
  const now = new Date();
  const candidateApplication = getCandidateApplication(candidateRows);
  const studentProfile = normalizeStudentProfile({ profile, roles, supabase, user, verification });
  studentProfile.candidateApplication = candidateApplication;

  const activeElections = elections.filter((election) => isActiveElection(election, now));
  const upcomingElections = elections.filter((election) => isUpcomingElection(election, now));
  const completedElections = elections.filter(
    (election) => election.status === 'completed' || new Date(election.voting_ends_at) < now,
  );
  const positionsByElection = groupBy(positions, 'election_id');
  const votesByElection = groupBy(votes, 'election_id');
  const activeElectionPreviews = activeElections.map((election) =>
    mapElectionPreview({ election, positionsByElection, status: 'Active', votesByElection }),
  );
  const upcomingElectionPreviews = upcomingElections.map((election) =>
    mapElectionPreview({ election, positionsByElection, status: 'Upcoming', votesByElection }),
  );
  const electionPreviews = [...activeElectionPreviews, ...upcomingElectionPreviews].slice(0, 5);
  const recentActivities = auditLogs.length
    ? mapAuditActivity(auditLogs)
    : createDerivedActivity({ candidateApplication, profile, verification, votes });
  const reminders = createReminders({ activeElectionPreviews, upcomingElections });
  const notifications = createNotifications({
    activeElectionPreviews,
    candidateApplication,
    studentProfile,
    upcomingElections,
  });

  return {
    dashboardStats: createDashboardStats({
      activeElections,
      candidateApplication,
      completedElections,
      upcomingElections,
      votes,
    }),
    electionPreviews,
    isFallback: false,
    notifications,
    participationStatus: createParticipationStatus(activeElectionPreviews),
    participationTrend: createParticipationTrend(votes),
    recentActivities,
    reminders,
    studentProfile,
  };
}

export const studentDashboardService = {
  async getDashboard({ expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) {
      throw userError;
    }

    if (!user?.id) {
      throw new Error('No authenticated Supabase user is available for the student dashboard.');
    }

    if (expectedUserId && expectedUserId !== user.id) {
      throw new Error('Authenticated user changed before the student dashboard request completed.');
    }

    const nowIso = new Date().toISOString();
    const [
      profileResponse,
      verificationResponse,
      rolesResponse,
      electionsResponse,
      candidateResponse,
      votesResponse,
      auditResponse,
    ] = await Promise.all([
      supabase
        .from('profiles')
        .select('id,email,first_name,last_name,phone,avatar_path,primary_role,verification_status,metadata,created_at,updated_at')
        .eq('id', user.id)
        .maybeSingle(),
      supabase
        .from('student_verifications')
        .select('user_id,student_number,faculty,department,level,academic_session,status,verified_at,rejection_reason,created_at,updated_at')
        .eq('user_id', user.id)
        .maybeSingle(),
      supabase.from('user_roles').select('role,assigned_at').eq('user_id', user.id).eq('is_active', true),
      supabase
        .from('elections')
        .select('id,title,description,academic_session,status,voting_starts_at,voting_ends_at,created_at')
        .in('status', visibleElectionStatuses)
        .order('voting_starts_at', { ascending: true }),
      supabase
        .from('candidates')
        .select('id,election_id,position_id,user_id,display_name,status,submitted_at,approved_at,rejection_reason,created_at,updated_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1),
      supabase
        .from('votes')
        .select('id,election_id,position_id,cast_at')
        .eq('voter_id', user.id)
        .order('cast_at', { ascending: false }),
      supabase
        .from('audit_logs')
        .select('id,action,entity_type,entity_id,election_id,after_data,metadata,created_at')
        .eq('actor_id', user.id)
        .order('created_at', { ascending: false })
        .limit(6),
    ]);

    const profile = assertNoError(profileResponse, 'Profile query');
    const verification = assertNoError(verificationResponse, 'Student verification query');
    const roleRows = assertNoError(rolesResponse, 'User roles query') || [];
    const elections = assertNoError(electionsResponse, 'Elections query') || [];
    const candidateRows = assertNoError(candidateResponse, 'Candidate application query') || [];
    const votes = assertNoError(votesResponse, 'Student votes query') || [];
    const auditLogs = assertNoError(auditResponse, 'Audit logs query') || [];
    const electionIds = elections.map((election) => election.id);
    const positions = electionIds.length
      ? assertNoError(
          await supabase
            .from('positions')
            .select('id,election_id,title,display_order,is_active')
            .in('election_id', electionIds)
            .eq('is_active', true)
            .order('display_order', { ascending: true }),
          'Election positions query',
        ) || []
      : [];
    const roles = [...new Set(compact([profile?.primary_role, ...roleRows.map((row) => row.role)]))];

    return buildDashboardData({
      auditLogs,
      candidateRows,
      elections: elections.filter(
        (election) =>
          election.status !== 'archived' ||
          new Date(election.voting_ends_at).toISOString() >= nowIso,
      ),
      positions,
      profile,
      roles,
      supabase,
      user,
      verification,
      votes,
    });
  },
};
