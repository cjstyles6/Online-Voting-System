import { Award, Bell, CheckCircle2, Clock3, ClipboardCheck, ShieldCheck, Trophy, Vote, XCircle } from 'lucide-react';
import { ROUTES } from '@/constants/routes.js';
import { requireSupabaseClient } from '@/lib/supabaseClient.js';

const visibleElectionStatuses = ['scheduled', 'active', 'paused', 'completed', 'archived', 'cancelled'];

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

function compact(items) {
  return items.filter(Boolean);
}

function titleCaseStatus(status = '') {
  return status
    .split('_')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ') || 'Pending';
}

function notificationTime(value) {
  if (!value) {
    return new Date().toISOString();
  }

  return value;
}

function isActiveElection(election, now = new Date()) {
  return (
    election.status === 'active' &&
    new Date(election.voting_starts_at) <= now &&
    new Date(election.voting_ends_at) >= now
  );
}

function isUpcomingSoon(election, now = new Date()) {
  const startsAt = new Date(election.voting_starts_at);
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  return (election.status === 'scheduled' || startsAt > now) && startsAt <= sevenDaysFromNow;
}

function notification({
  actionLabel,
  actionRoute,
  category,
  icon,
  id,
  message,
  priority = 'normal',
  timestamp,
  title,
  type = 'info',
  unread = true,
}) {
  return {
    actionLabel,
    actionRoute,
    category,
    icon,
    id,
    message,
    priority,
    timestamp: notificationTime(timestamp),
    title,
    type,
    unread,
  };
}

function createVerificationNotification(verification) {
  if (!verification) {
    return notification({
      actionLabel: 'Open Profile',
      actionRoute: ROUTES.student.profile,
      category: 'Account',
      icon: ShieldCheck,
      id: 'verification-missing',
      message: 'Submit or complete your student verification to unlock voting access.',
      priority: 'high',
      title: 'Verification required',
      type: 'warning',
    });
  }

  if (verification.status === 'verified') {
    return notification({
      actionLabel: 'View Dashboard',
      actionRoute: ROUTES.student.dashboard,
      category: 'Account',
      icon: CheckCircle2,
      id: 'verification-verified',
      message: 'Your student verification is approved for voting access.',
      priority: 'normal',
      timestamp: verification.verified_at || verification.updated_at,
      title: 'Verification approved',
      type: 'success',
      unread: false,
    });
  }

  if (verification.status === 'rejected') {
    return notification({
      actionLabel: 'Open Profile',
      actionRoute: ROUTES.student.profile,
      category: 'Account',
      icon: XCircle,
      id: 'verification-rejected',
      message: verification.rejection_reason || 'Your student verification was rejected. Review your details and try again.',
      priority: 'high',
      timestamp: verification.updated_at,
      title: 'Verification rejected',
      type: 'error',
    });
  }

  return notification({
    actionLabel: 'Open Profile',
    actionRoute: ROUTES.student.profile,
    category: 'Account',
    icon: ShieldCheck,
    id: 'verification-pending',
    message: 'Your student verification is still pending approval.',
    priority: 'high',
    timestamp: verification.updated_at || verification.created_at,
    title: 'Verification pending',
    type: 'warning',
  });
}

function createCandidateNotification(candidate) {
  if (!candidate) {
    return null;
  }

  const status = candidate.status;
  const base = {
    actionLabel: status === 'approved' ? 'Open Candidate Dashboard' : 'View Candidates',
    actionRoute: status === 'approved' ? ROUTES.candidate.dashboard : ROUTES.student.candidates,
    category: 'Candidate',
    icon: Award,
    id: `candidate-application-${candidate.id}-${status}`,
    timestamp: candidate.approved_at || candidate.submitted_at || candidate.updated_at,
  };

  if (status === 'approved') {
    return notification({
      ...base,
      message: 'Your candidate application has been approved. Candidate dashboard access is now available.',
      priority: 'high',
      title: 'Candidate application approved',
      type: 'success',
    });
  }

  if (status === 'rejected') {
    return notification({
      ...base,
      message: candidate.rejection_reason || 'Your candidate application was rejected after review.',
      priority: 'high',
      title: 'Candidate application rejected',
      type: 'error',
    });
  }

  if (status === 'submitted' || status === 'under_review') {
    return notification({
      ...base,
      message: `Your candidate application is ${titleCaseStatus(status)}.`,
      priority: 'normal',
      title: 'Candidate application submitted',
      type: 'info',
    });
  }

  return null;
}

function createElectionNotifications({ elections, votes }) {
  const now = new Date();
  const votesByElection = votes.reduce((groups, vote) => {
    const current = groups.get(vote.election_id) || [];
    groups.set(vote.election_id, [...current, vote]);
    return groups;
  }, new Map());

  return elections.flatMap((election) => {
    const positions = (election.positions || []).filter((position) => position.is_active);
    const electionVotes = votesByElection.get(election.id) || [];
    const active = isActiveElection(election, now);
    const upcomingSoon = isUpcomingSoon(election, now);

    return compact([
      active &&
        notification({
          actionLabel: 'Vote Now',
          actionRoute: ROUTES.student.voteElection(election.id),
          category: 'Election',
          icon: Vote,
          id: `active-election-${election.id}`,
          message: `${election.title} is open for voting until ${new Date(election.voting_ends_at).toLocaleString('en-NG')}.`,
          priority: 'high',
          timestamp: election.voting_starts_at,
          title: 'Active election available',
          type: 'info',
        }),
      upcomingSoon &&
        notification({
          actionLabel: 'View Election',
          actionRoute: ROUTES.student.electionDetails(election.id),
          category: 'Reminder',
          icon: Clock3,
          id: `upcoming-election-${election.id}`,
          message: `${election.title} starts ${new Date(election.voting_starts_at).toLocaleString('en-NG')}.`,
          priority: 'normal',
          timestamp: election.voting_starts_at,
          title: 'Upcoming election starts soon',
          type: 'reminder',
          unread: false,
        }),
      active &&
        positions.length > electionVotes.length &&
        notification({
          actionLabel: 'Continue Voting',
          actionRoute: ROUTES.student.voteElection(election.id),
          category: 'Voting',
          icon: ClipboardCheck,
          id: `voting-incomplete-${election.id}`,
          message: `${positions.length - electionVotes.length} position${positions.length - electionVotes.length === 1 ? '' : 's'} still need your vote.`,
          priority: 'high',
          timestamp: new Date().toISOString(),
          title: 'Voting still incomplete',
          type: 'warning',
        }),
    ]);
  });
}

function createResultNotifications(resultSnapshots) {
  return resultSnapshots.map((snapshot) =>
    notification({
      actionLabel: 'View Results',
      actionRoute: ROUTES.student.resultDetails(snapshot.election_id),
      category: 'Results',
      icon: Trophy,
      id: `result-published-${snapshot.id}`,
      message: `${snapshot.elections?.title || 'Election'} results are now published.`,
      priority: 'normal',
      timestamp: snapshot.published_at || snapshot.generated_at,
      title: 'Result published',
      type: 'success',
      unread: false,
    }),
  );
}

function createAuditNotifications(auditLogs) {
  return auditLogs.slice(0, 3).map((log) =>
    notification({
      actionLabel: 'Open Dashboard',
      actionRoute: ROUTES.student.dashboard,
      category: 'Account',
      icon: Bell,
      id: `audit-${log.id}`,
      message: `${titleCaseStatus(String(log.action).replaceAll('.', ' '))} recorded for ${log.entity_type}.`,
      priority: 'low',
      timestamp: log.created_at,
      title: 'Account activity recorded',
      type: 'info',
      unread: false,
    }),
  );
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
    throw new Error('Please sign in before loading notifications.');
  }

  if (expectedUserId && expectedUserId !== user.id) {
    throw new Error('Authenticated user changed before notifications loaded.');
  }

  return user;
}

export const notificationService = {
  async getStudentNotifications({ expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    const user = await getAuthenticatedUser(supabase, expectedUserId);

    const [verificationResponse, electionsResponse, votesResponse, candidatesResponse, resultsResponse, auditResponse] =
      await Promise.all([
        supabase
          .from('student_verifications')
          .select('user_id,status,rejection_reason,created_at,updated_at,verified_at')
          .eq('user_id', user.id)
          .maybeSingle(),
        supabase
          .from('elections')
          .select('id,title,academic_session,status,voting_starts_at,voting_ends_at,results_published_at,positions(id,is_active)')
          .in('status', visibleElectionStatuses)
          .order('voting_starts_at', { ascending: true }),
        supabase
          .from('votes')
          .select('id,election_id,position_id,cast_at')
          .eq('voter_id', user.id),
        supabase
          .from('candidates')
          .select('id,election_id,position_id,status,submitted_at,approved_at,rejection_reason,updated_at')
          .eq('user_id', user.id)
          .order('updated_at', { ascending: false, nullsFirst: false }),
        supabase
          .from('result_snapshots')
          .select('id,election_id,is_published,published_at,generated_at,elections(id,title)')
          .eq('is_published', true)
          .order('published_at', { ascending: false, nullsFirst: false })
          .limit(5),
        supabase
          .from('audit_logs')
          .select('id,action,entity_type,created_at')
          .eq('actor_id', user.id)
          .order('created_at', { ascending: false })
          .limit(5),
      ]);

    const verification = assertNoError(verificationResponse, 'Student notification verification query');
    const elections = assertNoError(electionsResponse, 'Student notification elections query') || [];
    const votes = assertNoError(votesResponse, 'Student notification votes query') || [];
    const candidates = assertNoError(candidatesResponse, 'Student notification candidate query') || [];
    const resultSnapshots = assertNoError(resultsResponse, 'Student notification results query') || [];
    const auditLogs = assertNoError(auditResponse, 'Student notification audit query', { optional: true }) || [];

    const notifications = compact([
      createVerificationNotification(verification),
      ...createCandidateNotificationList(candidates),
      ...createElectionNotifications({ elections, votes }),
      ...createResultNotifications(resultSnapshots),
      ...createAuditNotifications(auditLogs),
    ]).sort((a, b) => {
      const priorityOrder = { high: 0, normal: 1, low: 2 };
      return (
        (priorityOrder[a.priority] ?? 1) - (priorityOrder[b.priority] ?? 1) ||
        new Date(b.timestamp || 0) - new Date(a.timestamp || 0)
      );
    });

    return {
      notifications,
      unreadCount: notifications.filter((item) => item.unread).length,
    };
  },
};

function createCandidateNotificationList(candidates) {
  return candidates.map(createCandidateNotification).filter(Boolean);
}
