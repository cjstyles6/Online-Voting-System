import { requireSupabaseClient } from '@/lib/supabaseClient.js';

const visibleElectionStatuses = ['scheduled', 'active', 'paused', 'completed', 'archived', 'cancelled'];

function assertNoError(response, label) {
  if (response.error) {
    response.error.message = `${label}: ${response.error.message}`;
    throw response.error;
  }

  return response.data;
}

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || 'CN';
}

function safeNumber(value, fallback = 0) {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : fallback;
}

function getEligibleVoters(statistics = {}) {
  return safeNumber(
    statistics.eligible_voters ??
      statistics.total_eligible ??
      statistics.registered_voters ??
      statistics.total_voters,
  );
}

function getTurnout({ statistics = {}, totalVotes = 0 }) {
  const directTurnout = statistics.turnout_percentage ?? statistics.turnout ?? statistics.turnoutPercent;

  if (directTurnout !== undefined && directTurnout !== null) {
    return Number(safeNumber(directTurnout).toFixed(1));
  }

  const eligibleVoters = getEligibleVoters(statistics);
  return eligibleVoters ? Number(((totalVotes / eligibleVoters) * 100).toFixed(1)) : 0;
}

function statusLabel(snapshot, election) {
  if (snapshot?.is_published || election?.results_published_at) {
    return 'Published';
  }

  return 'Unavailable';
}

function groupBy(items, key) {
  return items.reduce((groups, item) => {
    const groupKey = item[key];
    const current = groups.get(groupKey) || [];
    groups.set(groupKey, [...current, item]);
    return groups;
  }, new Map());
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
    throw new Error('Please sign in before viewing results.');
  }

  if (expectedUserId && expectedUserId !== user.id) {
    throw new Error('Authenticated user changed before the results request completed.');
  }

  return user;
}

async function getCandidatesById(supabase, candidateIds) {
  const uniqueIds = [...new Set(candidateIds.filter(Boolean))];

  if (!uniqueIds.length) {
    return new Map();
  }

  const candidates = assertNoError(
    await supabase
      .from('candidates')
      .select('id,election_id,position_id,display_name,slogan,bio,manifesto,campaign_links,status')
      .in('id', uniqueIds)
      .eq('status', 'approved'),
    'Published result candidates query',
  ) || [];

  return new Map(candidates.map((candidate) => [candidate.id, candidate]));
}

async function getPositionsById(supabase, positionIds) {
  const uniqueIds = [...new Set(positionIds.filter(Boolean))];

  if (!uniqueIds.length) {
    return new Map();
  }

  const positions = assertNoError(
    await supabase
      .from('positions')
      .select('id,election_id,title,description,display_order,is_active')
      .in('id', uniqueIds),
    'Published result positions query',
  ) || [];

  return new Map(positions.map((position) => [position.id, position]));
}

function mapCandidateTotal(total, { candidate, position }) {
  const name = candidate?.display_name || 'Approved candidate';
  const campaignLinks =
    candidate?.campaign_links && typeof candidate.campaign_links === 'object'
      ? candidate.campaign_links
      : {};

  return {
    department: campaignLinks.department || '',
    id: candidate?.id || total.candidate_id,
    initials: getInitials(name),
    name,
    percentage: Number(safeNumber(total.vote_percentage).toFixed(1)),
    position: position?.title || 'Position',
    positionId: total.position_id,
    rank: total.rank || 0,
    slogan: candidate?.slogan || '',
    votes: safeNumber(total.total_votes),
  };
}

function buildPositionResults({ candidatesById, positions, totals }) {
  const totalsByPosition = groupBy(totals, 'position_id');

  return positions.map((position) => {
    const candidates = [...(totalsByPosition.get(position.id) || [])]
      .map((total) =>
        mapCandidateTotal(total, {
          candidate: candidatesById.get(total.candidate_id),
          position,
        }),
      )
      .sort((a, b) => (a.rank || 999) - (b.rank || 999) || b.votes - a.votes);
    const winner = candidates.find((candidate) => candidate.rank === 1) || candidates[0] || {
      id: `no-winner-${position.id}`,
      initials: 'NA',
      name: 'No winner published',
      percentage: 0,
      votes: 0,
    };

    return {
      candidates,
      id: position.id,
      title: position.title,
      totalVotes: candidates.reduce((sum, candidate) => sum + candidate.votes, 0),
      winner,
    };
  });
}

function mapElectionOverview({ candidatesById, positionById, snapshot, totals }) {
  const election = snapshot.elections;
  const statistics = snapshot.statistics || {};
  const totalVotes = safeNumber(snapshot.total_votes);
  const eligibleVoters = getEligibleVoters(statistics);
  const winners = totals
    .filter((total) => total.snapshot_id === snapshot.id && (total.rank === 1 || total.rank === null))
    .sort((a, b) => safeNumber(a.rank, 999) - safeNumber(b.rank, 999) || b.total_votes - a.total_votes)
    .map((total) =>
      mapCandidateTotal(total, {
        candidate: candidatesById.get(total.candidate_id),
        position: positionById.get(total.position_id),
      }),
    )
    .slice(0, 3);

  return {
    academicSession: election?.academic_session || 'Current',
    id: election?.id || snapshot.election_id,
    publishDate: snapshot.published_at || election?.results_published_at || snapshot.generated_at,
    resultStatus: statusLabel(snapshot, election),
    snapshotId: snapshot.id,
    status: statusLabel(snapshot, election),
    title: election?.title || 'Published election result',
    totalVotes,
    totalVoters: eligibleVoters,
    turnout: getTurnout({ statistics, totalVotes }),
    winnerPreview: winners[0] || null,
    winners,
  };
}

function mapPublishedElectionWithoutSnapshot(election) {
  return {
    academicSession: election.academic_session || 'Current',
    id: election.id,
    publishDate: election.results_published_at,
    resultStatus: 'Published',
    snapshotId: null,
    status: 'Published',
    title: election.title,
    totalVotes: 0,
    totalVoters: 0,
    turnout: 0,
    winnerPreview: null,
    winners: [],
  };
}

function buildCharts({ election, positions, totalVotes, totalVoters, turnout }) {
  const voteDistribution = positions.map((position) => ({
    name: position.title,
    votes: position.totalVotes,
  }));
  const candidateRanking = positions
    .flatMap((position) =>
      position.candidates.map((candidate) => ({
        name: candidate.name,
        position: position.title,
        votes: candidate.votes,
      })),
    )
    .sort((a, b) => b.votes - a.votes)
    .slice(0, 8);
  const turnoutChart = totalVoters
    ? [
        { name: 'Votes Cast', value: totalVotes },
        { name: 'Remaining Eligible', value: Math.max(totalVoters - totalVotes, 0) },
      ]
    : [{ name: 'Published Votes', value: totalVotes }];
  const positionResultChart = positions.flatMap((position) =>
    position.candidates.map((candidate) => ({
      candidate: candidate.name,
      position: position.title,
      votes: candidate.votes,
    })),
  );

  return {
    candidateRanking,
    positionResultChart,
    turnoutChart,
    turnoutOverTime: election?.statistics?.turnout_over_time || voteDistribution,
    voteDistribution,
    turnout,
  };
}

export const resultService = {
  async getStudentResults({ expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    await getAuthenticatedUser(supabase, expectedUserId);

    const [snapshotsResponse, electionsResponse] = await Promise.all([
      supabase
        .from('result_snapshots')
        .select(`
          id,
          election_id,
          generated_at,
          is_published,
          published_at,
          total_votes,
          statistics,
          elections(id,title,academic_session,status,results_published_at)
        `)
        .eq('is_published', true)
        .order('published_at', { ascending: false, nullsFirst: false }),
      supabase
        .from('elections')
        .select('id,title,academic_session,status,results_published_at')
        .not('results_published_at', 'is', null)
        .in('status', visibleElectionStatuses)
        .order('results_published_at', { ascending: false, nullsFirst: false }),
    ]);

    const snapshots = assertNoError(snapshotsResponse, 'Published result snapshots query') || [];
    const publishedElections = assertNoError(electionsResponse, 'Published elections query') || [];
    const snapshotIds = snapshots.map((snapshot) => snapshot.id);
    const totals = snapshotIds.length
      ? assertNoError(
          await supabase
            .from('result_candidate_totals')
            .select('id,snapshot_id,election_id,position_id,candidate_id,total_votes,rank,vote_percentage')
            .in('snapshot_id', snapshotIds),
          'Published result totals query',
        ) || []
      : [];
    const [candidatesById, positionById] = await Promise.all([
      getCandidatesById(supabase, totals.map((total) => total.candidate_id)),
      getPositionsById(supabase, totals.map((total) => total.position_id)),
    ]);
    const snapshotElectionIds = new Set(snapshots.map((snapshot) => snapshot.election_id));
    const overviewFromSnapshots = snapshots.map((snapshot) =>
      mapElectionOverview({
        candidatesById,
        positionById,
        snapshot,
        totals,
      }),
    );
    const overviewFromElectionPublishedAt = publishedElections
      .filter((election) => !snapshotElectionIds.has(election.id))
      .map(mapPublishedElectionWithoutSnapshot);
    const elections = [...overviewFromSnapshots, ...overviewFromElectionPublishedAt].sort(
      (a, b) => new Date(b.publishDate || 0) - new Date(a.publishDate || 0),
    );

    return {
      elections,
      summary: {
        published: elections.length,
        totalVotes: elections.reduce((sum, election) => sum + election.totalVotes, 0),
        turnout: elections.length
          ? Math.round(elections.reduce((sum, election) => sum + election.turnout, 0) / elections.length)
          : 0,
      },
    };
  },

  async getStudentResultDetails(electionId, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    await getAuthenticatedUser(supabase, expectedUserId);

    const [electionResponse, snapshotResponse] = await Promise.all([
      supabase
        .from('elections')
        .select('id,title,description,academic_session,status,results_published_at')
        .eq('id', electionId)
        .in('status', visibleElectionStatuses)
        .maybeSingle(),
      supabase
        .from('result_snapshots')
        .select('id,election_id,generated_at,is_published,published_at,total_votes,statistics')
        .eq('election_id', electionId)
        .eq('is_published', true)
        .order('published_at', { ascending: false, nullsFirst: false })
        .limit(1)
        .maybeSingle(),
    ]);

    const election = assertNoError(electionResponse, 'Result election details query');
    const snapshot = assertNoError(snapshotResponse, 'Latest published result snapshot query');

    if (!election) {
      return null;
    }

    if (!snapshot) {
      return {
        election: {
          id: election.id,
          publishDate: election.results_published_at,
          resultStatus: election.results_published_at ? 'Awaiting snapshot' : 'Unpublished',
          title: election.title,
        },
        isPublished: false,
      };
    }

    const [totalsResponse, positionsResponse] = await Promise.all([
      supabase
        .from('result_candidate_totals')
        .select('id,snapshot_id,election_id,position_id,candidate_id,total_votes,rank,vote_percentage')
        .eq('snapshot_id', snapshot.id)
        .eq('election_id', electionId),
      supabase
        .from('positions')
        .select('id,election_id,title,description,display_order,is_active')
        .eq('election_id', electionId)
        .eq('is_active', true)
        .order('display_order', { ascending: true }),
    ]);

    const totals = assertNoError(totalsResponse, 'Detailed result totals query') || [];
    const positionsRows = assertNoError(positionsResponse, 'Detailed result positions query') || [];
    const candidatesById = await getCandidatesById(supabase, totals.map((total) => total.candidate_id));
    const statistics = snapshot.statistics || {};
    const totalVotes = safeNumber(snapshot.total_votes);
    const totalVoters = getEligibleVoters(statistics);
    const turnout = getTurnout({ statistics, totalVotes });
    const positions = buildPositionResults({
      candidatesById,
      positions: positionsRows,
      totals,
    });

    return {
      academicSession: election.academic_session || 'Current',
      charts: buildCharts({ election: snapshot, positions, totalVotes, totalVoters, turnout }),
      description: election.description,
      id: election.id,
      isPublished: true,
      positions,
      publishDate: snapshot.published_at || election.results_published_at || snapshot.generated_at,
      resultStatus: 'Published',
      snapshotId: snapshot.id,
      status: 'Published',
      statistics,
      title: election.title,
      totalVotes,
      totalVoters,
      turnout,
    };
  },
};
