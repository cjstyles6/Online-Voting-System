import { requireSupabaseClient } from '@/lib/supabaseClient.js';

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

function isElectionActive(election, now = new Date()) {
  return (
    election?.status === 'active' &&
    new Date(election.voting_starts_at) <= now &&
    new Date(election.voting_ends_at) >= now
  );
}

function activeElectionQuery(supabase, nowIso) {
  return supabase
    .from('elections')
    .select('id,title,description,academic_session,status,voting_starts_at,voting_ends_at,positions(id,election_id,title,description,display_order,is_active)')
    .eq('status', 'active')
    .lte('voting_starts_at', nowIso)
    .gte('voting_ends_at', nowIso)
    .order('voting_ends_at', { ascending: true });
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
    throw new Error('Please sign in before voting.');
  }

  if (expectedUserId && expectedUserId !== user.id) {
    throw new Error('Authenticated user changed before this voting request completed.');
  }

  return user;
}

async function getVerification(supabase, userId) {
  return assertNoError(
    await supabase
      .from('student_verifications')
      .select('user_id,status,student_number,department,level')
      .eq('user_id', userId)
      .maybeSingle(),
    'Voting verification query',
  );
}

function assertVerified(verification) {
  if (verification?.status !== 'verified') {
    throw new Error('Only verified students can vote.');
  }
}

function duplicateVoteError(error) {
  return error?.code === '23505' || /duplicate|unique/i.test(error?.message || '');
}

function mapVoteElection(election, votes = []) {
  const positions = [...(election.positions || [])]
    .filter((position) => position.is_active)
    .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
  const votesForElection = votes.filter((vote) => vote.election_id === election.id);
  const voted = new Set(votesForElection.map((vote) => vote.position_id)).size;
  const total = positions.length;

  return {
    academicSession: election.academic_session || 'Current',
    countdownTarget: election.voting_ends_at,
    description: election.description || 'Open voting window for verified students.',
    endDate: election.voting_ends_at,
    hasVoted: total > 0 && voted >= total,
    id: election.id,
    participation: { total, voted },
    positionsCount: total,
    progress: total ? Math.min(100, Math.round((voted / total) * 100)) : 0,
    startDate: election.voting_starts_at,
    status: total > 0 && voted >= total ? 'completed' : 'in-progress',
    title: election.title,
    votesCast: voted,
  };
}

function mapCandidate(candidate, verification) {
  const campaignLinks =
    candidate.campaign_links && typeof candidate.campaign_links === 'object'
      ? candidate.campaign_links
      : {};
  const department = campaignLinks.department || verification?.department || 'Department pending';
  const level = campaignLinks.level || verification?.level || 'Verified student';

  return {
    course: department,
    department,
    experience: [
      level,
      candidate.slogan ? 'Campaign profile' : 'Approved candidate',
    ],
    id: candidate.id,
    image: candidate.image_path,
    initials: getInitials(candidate.display_name),
    manifesto: candidate.manifesto || candidate.bio || 'Campaign statement will appear here when published.',
    name: candidate.display_name,
    slogan: candidate.slogan || 'Committed to student representation.',
  };
}

function mapVotingFlow({ candidates, election, positions, votes, verifications }) {
  const votesByPosition = new Map(votes.map((vote) => [vote.position_id, vote]));
  const completedPositionCount = votesByPosition.size;
  const verificationsByUserId = new Map(verifications.map((verification) => [verification.user_id, verification]));
  const candidatesByPosition = candidates.reduce((groups, candidate) => {
    const verification = verificationsByUserId.get(candidate.user_id);
    const current = groups[candidate.position_id] || [];
    return { ...groups, [candidate.position_id]: [...current, mapCandidate(candidate, verification)] };
  }, {});

  const mappedPositions = positions.map((position) => {
    const vote = votesByPosition.get(position.id);
    const votedCandidate = vote ? candidates.find((candidate) => candidate.id === vote.candidate_id) : null;

    return {
      alreadyVoted: Boolean(vote),
      description: position.description || `Vote for ${position.title}.`,
      id: position.id,
      maxSelections: 1,
      title: position.title,
      votedAt: vote?.cast_at || null,
      votedCandidateId: vote?.candidate_id || null,
      votedCandidateName: votedCandidate?.display_name || null,
    };
  });

  return {
    allCompleted: mappedPositions.length > 0 && mappedPositions.every((position) => position.alreadyVoted),
    candidates: candidatesByPosition,
    election: {
      academicSession: election.academic_session || 'Current',
      description: election.description || 'Open voting window for verified students.',
      id: election.id,
      status: election.status,
      title: election.title,
      votingEndsAt: election.voting_ends_at,
      votingStartsAt: election.voting_starts_at,
    },
    isActive: isElectionActive(election),
    positions: mappedPositions,
    progress: {
      completed: completedPositionCount,
      total: mappedPositions.length,
      percent: mappedPositions.length
        ? Math.min(100, Math.round((completedPositionCount / mappedPositions.length) * 100))
        : 0,
    },
    votes,
  };
}

async function generateReceiptHash(parts) {
  const randomBytes = new Uint8Array(16);

  if (!globalThis.crypto?.getRandomValues) {
    throw new Error('Secure vote receipt generation is not available in this browser.');
  }

  globalThis.crypto.getRandomValues(randomBytes);

  const randomHex = [...randomBytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  const rawReceipt = [...parts, Date.now(), randomHex].join(':');

  if (globalThis.crypto?.subtle && globalThis.TextEncoder) {
    const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(rawReceipt));
    return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  }

  return `receipt_${randomHex}_${Date.now().toString(36)}`;
}

export const voteService = {
  async getVoteNow({ expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    const user = await getAuthenticatedUser(supabase, expectedUserId);
    const nowIso = new Date().toISOString();

    const [verificationResponse, electionsResponse, votesResponse] = await Promise.all([
      supabase
        .from('student_verifications')
        .select('user_id,status,student_number,department,level')
        .eq('user_id', user.id)
        .maybeSingle(),
      activeElectionQuery(supabase, nowIso),
      supabase
        .from('votes')
        .select('id,election_id,position_id,candidate_id,cast_at,receipt_hash')
        .eq('voter_id', user.id),
    ]);

    const verification = assertNoError(verificationResponse, 'Voting center verification query');
    const elections = assertNoError(electionsResponse, 'Active voting elections query') || [];
    const votes = assertNoError(votesResponse, 'Student voting progress query') || [];
    const activeElections = elections.map((election) => mapVoteElection(election, votes));

    return {
      activeElections,
      isVerified: verification?.status === 'verified',
      verification,
    };
  },

  async getVotingFlow(electionId, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    const user = await getAuthenticatedUser(supabase, expectedUserId);

    const [verificationResponse, electionResponse, positionsResponse, candidatesResponse, votesResponse] = await Promise.all([
      supabase
        .from('student_verifications')
        .select('user_id,status,student_number,department,level')
        .eq('user_id', user.id)
        .maybeSingle(),
      supabase
        .from('elections')
        .select('id,title,description,academic_session,status,voting_starts_at,voting_ends_at')
        .eq('id', electionId)
        .maybeSingle(),
      supabase
        .from('positions')
        .select('id,election_id,title,description,display_order,is_active')
        .eq('election_id', electionId)
        .eq('is_active', true)
        .order('display_order', { ascending: true }),
      supabase
        .from('candidates')
        .select('id,election_id,position_id,user_id,display_name,slogan,bio,manifesto,image_path,campaign_links,status')
        .eq('election_id', electionId)
        .eq('status', 'approved')
        .order('display_name', { ascending: true }),
      supabase
        .from('votes')
        .select('id,election_id,position_id,candidate_id,cast_at,receipt_hash')
        .eq('voter_id', user.id)
        .eq('election_id', electionId),
    ]);

    const verification = assertNoError(verificationResponse, 'Voting flow verification query');
    const election = assertNoError(electionResponse, 'Voting flow election query');
    const positions = assertNoError(positionsResponse, 'Voting flow positions query') || [];
    const candidates = assertNoError(candidatesResponse, 'Voting flow candidates query') || [];
    const votes = assertNoError(votesResponse, 'Voting flow votes query') || [];

    if (!election) {
      return null;
    }

    if (!isElectionActive(election)) {
      throw new Error('This election is not currently open for voting.');
    }

    const verifications = candidates.length
      ? assertNoError(
          await supabase
            .from('student_verifications')
            .select('user_id,department,level,status')
            .in('user_id', [...new Set(candidates.map((candidate) => candidate.user_id))]),
          'Voting flow candidate verification query',
        ) || []
      : [];

    return {
      ...mapVotingFlow({ candidates, election, positions, votes, verifications }),
      isVerified: verification?.status === 'verified',
      verification,
    };
  },

  async submitVote({ candidateId, electionId, positionId }, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    const user = await getAuthenticatedUser(supabase, expectedUserId);
    const verification = await getVerification(supabase, user.id);
    assertVerified(verification);

    const [electionResponse, positionResponse, candidateResponse, existingVoteResponse] = await Promise.all([
      supabase
        .from('elections')
        .select('id,title,status,voting_starts_at,voting_ends_at')
        .eq('id', electionId)
        .maybeSingle(),
      supabase
        .from('positions')
        .select('id,election_id,title,is_active')
        .eq('id', positionId)
        .eq('election_id', electionId)
        .maybeSingle(),
      supabase
        .from('candidates')
        .select('id,election_id,position_id,status,display_name')
        .eq('id', candidateId)
        .eq('election_id', electionId)
        .eq('position_id', positionId)
        .maybeSingle(),
      supabase
        .from('votes')
        .select('id,receipt_hash')
        .eq('voter_id', user.id)
        .eq('election_id', electionId)
        .eq('position_id', positionId)
        .maybeSingle(),
    ]);

    const election = assertNoError(electionResponse, 'Vote election validation query');
    const position = assertNoError(positionResponse, 'Vote position validation query');
    const candidate = assertNoError(candidateResponse, 'Vote candidate validation query');
    const existingVote = assertNoError(existingVoteResponse, 'Duplicate vote validation query');

    if (!election || !isElectionActive(election)) {
      throw new Error('This election is not currently open for voting.');
    }

    if (!position?.is_active) {
      throw new Error('This position is not available for voting.');
    }

    if (candidate?.status !== 'approved') {
      throw new Error('The selected candidate is not approved for this ballot.');
    }

    if (existingVote) {
      throw new Error('You have already voted for this position.');
    }

    const receiptHash = await generateReceiptHash([user.id, electionId, positionId, candidateId]);

    try {
      return assertNoError(
        await supabase
          .from('votes')
          .insert({
            candidate_id: candidateId,
            election_id: electionId,
            metadata: {
              client: 'student-vote-module',
              source: 'student_portal',
            },
            position_id: positionId,
            receipt_hash: receiptHash,
            voter_id: user.id,
          })
          .select('id,election_id,position_id,candidate_id,cast_at,receipt_hash')
          .single(),
        'Vote submission',
      );
    } catch (error) {
      if (duplicateVoteError(error)) {
        throw new Error('You have already voted for this position.');
      }

      throw error;
    }
  },
};
