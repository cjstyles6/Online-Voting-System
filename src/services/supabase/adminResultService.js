import { requireSupabaseClient } from '@/lib/supabaseClient.js';

const completedLikeStatuses = ['completed', 'archived'];
const resultStatusLabels = {
  archived: 'Archived',
  draft: 'Draft Preview',
  live: 'Live Preview',
  published: 'Published',
  unpublished: 'Unpublished',
};

function assertNoError(response, label) {
  if (response.error) {
    response.error.message = `${label}: ${response.error.message}`;
    throw response.error;
  }

  return response.data;
}

function safeNumber(value, fallback = 0) {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : fallback;
}

function roundPercent(value) {
  return Number(safeNumber(value).toFixed(1));
}

function titleCaseStatus(status = '') {
  return String(status || 'unknown')
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function formatDateTime(value) {
  return value ? new Date(value).toLocaleString() : 'Not available';
}

function fullName(profile, fallback = 'Admin') {
  const name = [profile?.first_name, profile?.last_name].filter(Boolean).join(' ').trim();
  return name || profile?.email || fallback;
}

function candidateName(candidate) {
  const profileName = fullName(candidate?.profile, '');
  return candidate?.display_name || profileName || 'Approved candidate';
}

function candidateDepartment(candidate) {
  const links = candidate?.campaign_links && typeof candidate.campaign_links === 'object' ? candidate.campaign_links : {};
  return (
    links.department ||
    candidate?.verification?.department ||
    candidate?.profile?.metadata?.department ||
    'Unassigned'
  );
}

function groupBy(items, key) {
  return items.reduce((groups, item) => {
    const groupKey = item[key];
    const current = groups.get(groupKey) || [];
    groups.set(groupKey, [...current, item]);
    return groups;
  }, new Map());
}

function latestByElection(snapshots) {
  return snapshots.reduce((map, snapshot) => {
    const current = map.get(snapshot.election_id);
    const currentTime = new Date(current?.generated_at || current?.created_at || 0).getTime();
    const nextTime = new Date(snapshot.generated_at || snapshot.created_at || 0).getTime();

    if (!current || nextTime > currentTime) {
      map.set(snapshot.election_id, snapshot);
    }

    return map;
  }, new Map());
}

function getEligibleVoters(statistics = {}, verifiedStudentsCount = 0) {
  return safeNumber(
    statistics.eligible_voters ??
      statistics.total_eligible ??
      statistics.registered_voters ??
      statistics.total_voters ??
      verifiedStudentsCount,
  );
}

function getTurnout({ totalVotes = 0, statistics = {}, verifiedStudentsCount = 0 }) {
  const directTurnout = statistics.turnout_percentage ?? statistics.turnout ?? statistics.turnoutPercent;

  if (directTurnout !== undefined && directTurnout !== null) {
    return roundPercent(directTurnout);
  }

  const eligibleVoters = getEligibleVoters(statistics, verifiedStudentsCount);
  return eligibleVoters ? roundPercent((totalVotes / eligibleVoters) * 100) : 0;
}

function isCompletedElection(election, now = new Date()) {
  return completedLikeStatuses.includes(election.status) || Boolean(election.voting_ends_at && new Date(election.voting_ends_at) < now);
}

function getResultStatus(snapshot) {
  if (!snapshot) {
    return resultStatusLabels.live;
  }

  return snapshot.is_published ? resultStatusLabels.published : resultStatusLabels.unpublished;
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
    throw new Error('Please sign in before managing election results.');
  }

  if (expectedUserId && expectedUserId !== user.id) {
    throw new Error('Authenticated user changed before the result request completed.');
  }

  return user;
}

async function getVerifiedStudentCount(supabase) {
  const { count, error } = await supabase
    .from('student_verifications')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'verified');

  if (error) {
    throw error;
  }

  return count || 0;
}

function mapOverviewResult(election, { snapshot, votes = [], verifiedStudentsCount }) {
  const statistics = snapshot?.statistics || {};
  const totalVotes = safeNumber(snapshot?.total_votes, votes.length);
  const resultStatus = getResultStatus(snapshot);

  return {
    academicSession: election.academic_session || 'Not set',
    electionStatus: titleCaseStatus(election.status),
    generatedAt: snapshot?.generated_at || null,
    id: election.id,
    isLivePreview: !snapshot,
    lastUpdated: snapshot?.generated_at || election.updated_at || election.created_at,
    publishedAt: snapshot?.published_at || election.results_published_at || null,
    resultStatus,
    session: election.academic_session || 'Not set',
    snapshotId: snapshot?.id || null,
    source: snapshot ? 'snapshot' : 'live',
    title: election.title,
    totalVotes,
    totalVoters: getEligibleVoters(statistics, verifiedStudentsCount),
    turnout: getTurnout({ totalVotes, statistics, verifiedStudentsCount }),
  };
}

function buildLiveTotals(votes, candidates) {
  const candidatesByPosition = groupBy(candidates, 'position_id');
  const voteCountByCandidate = votes.reduce((counts, vote) => {
    counts.set(vote.candidate_id, (counts.get(vote.candidate_id) || 0) + 1);
    return counts;
  }, new Map());

  return [...candidatesByPosition.entries()].flatMap(([positionId, positionCandidates]) => {
    const totalPositionVotes = positionCandidates.reduce(
      (sum, candidate) => sum + safeNumber(voteCountByCandidate.get(candidate.id)),
      0,
    );

    return positionCandidates
      .map((candidate) => ({
        candidate_id: candidate.id,
        election_id: candidate.election_id,
        position_id: positionId,
        total_votes: safeNumber(voteCountByCandidate.get(candidate.id)),
        vote_percentage: totalPositionVotes ? (safeNumber(voteCountByCandidate.get(candidate.id)) / totalPositionVotes) * 100 : 0,
      }))
      .sort((a, b) => b.total_votes - a.total_votes)
      .map((total, index) => ({
        ...total,
        rank: index + 1,
      }));
  });
}

function buildPositionResults({ candidatesById, positions, totals }) {
  const totalsByPosition = groupBy(totals, 'position_id');

  return positions.map((position) => {
    const candidates = [...(totalsByPosition.get(position.id) || [])]
      .map((total) => {
        const candidate = candidatesById.get(total.candidate_id);

        return {
          department: candidateDepartment(candidate),
          id: total.candidate_id,
          name: candidateName(candidate),
          percentage: roundPercent(total.vote_percentage),
          position: position.title,
          positionId: position.id,
          rank: total.rank || 0,
          slogan: candidate?.slogan || '',
          votes: safeNumber(total.total_votes),
        };
      })
      .sort((a, b) => safeNumber(a.rank, 999) - safeNumber(b.rank, 999) || b.votes - a.votes);
    const winner = candidates[0] || {
      department: 'No candidates',
      id: `no-winner-${position.id}`,
      name: 'No winner available',
      percentage: 0,
      votes: 0,
    };

    return {
      candidates,
      description: position.description || '',
      id: position.id,
      title: position.title,
      totalVotes: candidates.reduce((sum, candidate) => sum + candidate.votes, 0),
      winner,
    };
  });
}

function buildDepartmentChart(positions) {
  const departmentVotes = positions
    .flatMap((position) => position.candidates)
    .reduce((counts, candidate) => {
      counts.set(candidate.department, (counts.get(candidate.department) || 0) + candidate.votes);
      return counts;
    }, new Map());

  return [...departmentVotes.entries()]
    .map(([department, turnout]) => ({ department, turnout }))
    .sort((a, b) => b.turnout - a.turnout)
    .slice(0, 8);
}

function buildPublicationHistory(snapshot, auditLogs, actorById) {
  const history = [];

  if (snapshot?.generated_at) {
    history.push({
      at: snapshot.generated_at,
      by: fullName(actorById.get(snapshot.generated_by), 'Election Admin'),
      label: 'Snapshot generated',
    });
  }

  if (snapshot?.published_at) {
    history.push({
      at: snapshot.published_at,
      by: 'Election Admin',
      label: snapshot.is_published ? 'Result published' : 'Result publication updated',
    });
  }

  auditLogs.forEach((log) => {
    history.push({
      at: log.created_at,
      by: fullName(actorById.get(log.actor_id), 'Election Admin'),
      label: titleCaseStatus(String(log.metadata?.publication_state || log.action).replaceAll('.', ' ')),
    });
  });

  return history
    .filter((item) => item.at)
    .sort((a, b) => new Date(b.at) - new Date(a.at));
}

async function getCandidatesWithProfiles(supabase, electionId) {
  const candidates = assertNoError(
    await supabase
      .from('candidates')
      .select('id,election_id,position_id,user_id,display_name,slogan,campaign_links,status')
      .eq('election_id', electionId)
      .eq('status', 'approved'),
    'Admin result approved candidates query',
  ) || [];
  const userIds = [...new Set(candidates.map((candidate) => candidate.user_id).filter(Boolean))];

  if (!userIds.length) {
    return candidates;
  }

  const [profilesResponse, verificationsResponse] = await Promise.all([
    supabase
      .from('profiles')
      .select('id,email,first_name,last_name,metadata')
      .in('id', userIds),
    supabase
      .from('student_verifications')
      .select('user_id,department,level,status')
      .in('user_id', userIds),
  ]);
  const profiles = assertNoError(profilesResponse, 'Admin result candidate profiles query') || [];
  const verifications = assertNoError(verificationsResponse, 'Admin result candidate verifications query') || [];
  const profileById = new Map(profiles.map((profile) => [profile.id, profile]));
  const verificationByUserId = new Map(verifications.map((verification) => [verification.user_id, verification]));

  return candidates.map((candidate) => ({
    ...candidate,
    profile: profileById.get(candidate.user_id) || null,
    verification: verificationByUserId.get(candidate.user_id) || null,
  }));
}

export const adminResultService = {
  async getAdminResults({ expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    await getAuthenticatedUser(supabase, expectedUserId);

    const now = new Date();
    const [electionsResponse, snapshotsResponse, votesResponse, verifiedStudentsCount] = await Promise.all([
      supabase
        .from('elections')
        .select('id,title,academic_session,status,voting_starts_at,voting_ends_at,results_published_at,created_at,updated_at')
        .order('voting_ends_at', { ascending: false, nullsFirst: false }),
      supabase
        .from('result_snapshots')
        .select('id,election_id,generated_by,generated_at,is_published,published_at,total_votes,statistics,created_at')
        .order('generated_at', { ascending: false }),
      supabase
        .from('votes')
        .select('id,election_id,position_id,candidate_id,cast_at'),
      getVerifiedStudentCount(supabase),
    ]);
    const elections = assertNoError(electionsResponse, 'Admin results elections query') || [];
    const snapshots = assertNoError(snapshotsResponse, 'Admin results snapshots query') || [];
    const votes = assertNoError(votesResponse, 'Admin results votes query') || [];
    const latestSnapshotByElection = latestByElection(snapshots);
    const votesByElection = groupBy(votes, 'election_id');
    const results = elections
      .filter((election) => isCompletedElection(election, now) || latestSnapshotByElection.has(election.id))
      .map((election) =>
        mapOverviewResult(election, {
          snapshot: latestSnapshotByElection.get(election.id),
          verifiedStudentsCount,
          votes: votesByElection.get(election.id) || [],
        }),
      )
      .sort((a, b) => new Date(b.lastUpdated || 0) - new Date(a.lastUpdated || 0));

    return {
      filters: {
        publicationStatuses: [...new Set(results.map((result) => result.resultStatus))].sort(),
        sessions: [...new Set(results.map((result) => result.session).filter(Boolean))].sort(),
        statuses: [...new Set(results.map((result) => result.electionStatus))].sort(),
      },
      results,
    };
  },

  async getAdminResultDetails(electionId, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    await getAuthenticatedUser(supabase, expectedUserId);

    const [electionResponse, positionsResponse, snapshotsResponse, votesResponse, verifiedStudentsCount, auditLogsResponse] =
      await Promise.all([
        supabase
          .from('elections')
          .select('id,title,description,academic_session,status,voting_starts_at,voting_ends_at,results_published_at,created_at,updated_at')
          .eq('id', electionId)
          .maybeSingle(),
        supabase
          .from('positions')
          .select('id,election_id,title,description,seats_count,is_active,display_order')
          .eq('election_id', electionId)
          .order('display_order', { ascending: true }),
        supabase
          .from('result_snapshots')
          .select('id,election_id,generated_by,generated_at,is_published,published_at,total_votes,statistics,created_at')
          .eq('election_id', electionId)
          .order('generated_at', { ascending: false })
          .limit(1),
        supabase
          .from('votes')
          .select('id,election_id,position_id,candidate_id,cast_at')
          .eq('election_id', electionId),
        getVerifiedStudentCount(supabase),
        supabase
          .from('audit_logs')
          .select('id,actor_id,action,entity_type,entity_id,election_id,metadata,created_at')
          .eq('election_id', electionId)
          .eq('entity_type', 'result_snapshot')
          .order('created_at', { ascending: false })
          .limit(12),
      ]);
    const election = assertNoError(electionResponse, 'Admin result election query');

    if (!election) {
      return null;
    }

    const positions = assertNoError(positionsResponse, 'Admin result positions query') || [];
    const snapshots = assertNoError(snapshotsResponse, 'Admin result snapshots query') || [];
    const votes = assertNoError(votesResponse, 'Admin result votes query') || [];
    const auditLogs = assertNoError(auditLogsResponse, 'Admin result audit logs query') || [];
    const snapshot = snapshots[0] || null;
    const candidates = await getCandidatesWithProfiles(supabase, electionId);
    const candidatesById = new Map(candidates.map((candidate) => [candidate.id, candidate]));
    const totals = snapshot
      ? assertNoError(
          await supabase
            .from('result_candidate_totals')
            .select('id,snapshot_id,election_id,position_id,candidate_id,total_votes,rank,vote_percentage,created_at')
            .eq('snapshot_id', snapshot.id),
          'Admin result candidate totals query',
        ) || []
      : buildLiveTotals(votes, candidates);
    const positionResults = buildPositionResults({ candidatesById, positions, totals });
    const statistics = snapshot?.statistics || {};
    const totalVotes = safeNumber(snapshot?.total_votes, votes.length);
    const totalVoters = getEligibleVoters(statistics, verifiedStudentsCount);
    const turnout = getTurnout({ totalVotes, statistics, verifiedStudentsCount });
    const actorIds = [...new Set([snapshot?.generated_by, ...auditLogs.map((log) => log.actor_id)].filter(Boolean))];
    const actors = actorIds.length
      ? assertNoError(
          await supabase.from('profiles').select('id,email,first_name,last_name').in('id', actorIds),
          'Admin result audit actors query',
        ) || []
      : [];
    const actorById = new Map(actors.map((profile) => [profile.id, profile]));

    return {
      academicSession: election.academic_session || 'Not set',
      departmentParticipation: buildDepartmentChart(positionResults),
      electionStatus: titleCaseStatus(election.status),
      generatedAt: snapshot?.generated_at || null,
      id: election.id,
      isLivePreview: !snapshot,
      lastUpdated: snapshot?.generated_at || election.updated_at || election.created_at,
      positionComparison: positionResults.map((position) => ({ position: position.title, votes: position.totalVotes })),
      positions: positionResults,
      publicationHistory: buildPublicationHistory(snapshot, auditLogs, actorById),
      publishedAt: snapshot?.published_at || election.results_published_at || null,
      resultStatus: getResultStatus(snapshot),
      session: election.academic_session || 'Not set',
      snapshotId: snapshot?.id || null,
      sourceLabel: snapshot ? 'Official snapshot' : 'Draft live preview',
      status: getResultStatus(snapshot),
      title: election.title,
      totalVotes,
      totalVoters,
      turnout,
      turnoutBreakdown: totalVoters
        ? [
            { name: 'Votes Cast', value: totalVotes },
            { name: 'Remaining Eligible', value: Math.max(totalVoters - totalVotes, 0) },
          ]
        : [{ name: 'Counted Votes', value: totalVotes }],
      verifiedVoters: totalVoters,
    };
  },

  async publishResult(electionId, publish = true, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    const user = await getAuthenticatedUser(supabase, expectedUserId);
    const snapshots = assertNoError(
      await supabase
        .from('result_snapshots')
        .select('id,election_id,is_published,published_at,total_votes,statistics,generated_at')
        .eq('election_id', electionId)
        .order('generated_at', { ascending: false })
        .limit(1),
      'Admin result publish snapshot lookup',
    ) || [];
    const snapshot = snapshots[0];

    if (!snapshot) {
      throw new Error('Generate a result snapshot before publishing this election result.');
    }

    const now = new Date().toISOString();
    const updatedSnapshot = assertNoError(
      await supabase
        .from('result_snapshots')
        .update({
          is_published: Boolean(publish),
          published_at: publish ? now : null,
        })
        .eq('id', snapshot.id)
        .select('id,election_id,is_published,published_at,total_votes,statistics,generated_at')
        .single(),
      'Admin result publish update',
    );

    await assertNoError(
      await supabase
        .from('elections')
        .update({ results_published_at: publish ? now : null })
        .eq('id', electionId)
        .select('id')
        .single(),
      'Admin result election publication update',
    );

    await assertNoError(
      await supabase.from('audit_logs').insert({
        action: 'results.published',
        actor_id: user.id,
        after_data: updatedSnapshot,
        before_data: snapshot,
        election_id: electionId,
        entity_id: snapshot.id,
        entity_type: 'result_snapshot',
        metadata: {
          publication_state: publish ? 'published' : 'unpublished',
          source: 'admin-results',
        },
      }),
      'Admin result audit log insert',
    );

    return updatedSnapshot;
  },
};
