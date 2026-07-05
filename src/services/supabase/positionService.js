import { requireSupabaseClient } from '@/lib/supabaseClient.js';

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

function countBy(items, key) {
  return items.reduce((counts, item) => {
    const countKey = item[key];
    counts[countKey] = (counts[countKey] || 0) + 1;
    return counts;
  }, {});
}

function slugify(value = '') {
  const slug = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return slug || `position-${Date.now()}`;
}

function normalizeSlug(value = '') {
  return slugify(value);
}

function isDuplicateSlugError(error) {
  return error?.code === '23505' || /positions.*slug|duplicate key|unique/i.test(error?.message || '');
}

function mapDuplicateSlugError(error) {
  if (!isDuplicateSlugError(error)) {
    return error;
  }

  const duplicateError = new Error('A position with this slug already exists for this election. Choose another slug or title.');
  duplicateError.code = 'DUPLICATE_POSITION_SLUG';
  return duplicateError;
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
    throw new Error('No authenticated Supabase user is available for positions.');
  }

  if (expectedUserId && expectedUserId !== user.id) {
    throw new Error('Authenticated user changed before the positions request completed.');
  }

  return user;
}

function mapElection(election) {
  if (!election) {
    return null;
  }

  return {
    academicSession: election.academic_session || 'Not set',
    id: election.id,
    slug: election.slug,
    status: election.status,
    title: election.title,
    votingEndsAt: election.voting_ends_at,
    votingStartsAt: election.voting_starts_at,
  };
}

function mapPosition(position, aggregates = {}) {
  const metadata = position.metadata || {};
  const candidateCount = aggregates.candidateCount || 0;
  const approvedCandidateCount = aggregates.approvedCandidateCount || 0;
  const rejectedCandidateCount = aggregates.rejectedCandidateCount || 0;
  const voteCount = aggregates.voteCount || 0;

  return {
    activeLabel: position.is_active ? 'Active' : 'Inactive',
    approvedCandidateCount,
    candidateCount,
    candidatesCount: candidateCount,
    createdAt: position.created_at,
    description: position.description || '',
    displayOrder: position.display_order,
    electionId: position.election_id,
    eligibilityRules: metadata.eligibility_rules || '',
    id: position.id,
    isActive: position.is_active,
    maxCandidates: position.max_candidates || '',
    metadata,
    rejectedCandidateCount,
    seats: position.seats_count,
    seatsCount: position.seats_count,
    slug: position.slug,
    title: position.title,
    updatedAt: position.updated_at,
    voteCount,
    votesCount: voteCount,
    votingStatus: `${voteCount} votes`,
  };
}

function mapCandidate(candidate, votesByCandidate = {}) {
  return {
    approvedAt: candidate.approved_at,
    displayName: candidate.display_name,
    id: candidate.id,
    imagePath: candidate.image_path,
    slogan: candidate.slogan,
    status: candidate.status,
    submittedAt: candidate.submitted_at,
    userId: candidate.user_id,
    votesCount: votesByCandidate[candidate.id] || 0,
  };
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

function buildPositionPayload(payload, electionId) {
  const maxCandidates = payload.maxCandidates === '' || payload.maxCandidates == null ? null : Number(payload.maxCandidates);

  return {
    election_id: electionId,
    title: payload.title.trim(),
    slug: normalizeSlug(payload.slug || payload.title),
    description: payload.description?.trim() || null,
    seats_count: Number(payload.seats || payload.seatsCount || 1),
    max_candidates: maxCandidates,
    display_order: Number(payload.displayOrder || 0),
    is_active: Boolean(payload.isActive),
    metadata: {
      eligibility_rules: payload.eligibilityRules?.trim() || '',
    },
  };
}

async function createAuditLog(supabase, { action, afterData, beforeData, electionId, entityId, metadata, userId }) {
  const response = await supabase.from('audit_logs').insert({
    actor_id: userId,
    action,
    entity_type: 'position',
    entity_id: entityId,
    election_id: electionId,
    before_data: beforeData || null,
    after_data: afterData || null,
    metadata: metadata || {},
  });

  assertOptionalNoError(response, 'Position audit log insert');
}

async function touchElectionSetup(supabase, electionId, userId) {
  assertOptionalNoError(
    await supabase.from('elections').update({ updated_by: userId }).eq('id', electionId),
    'Election setup timestamp update',
  );
}

async function getAvailableSlug(supabase, electionId, titleOrSlug, currentPositionId) {
  const baseSlug = normalizeSlug(titleOrSlug);

  for (let index = 0; index < 25; index += 1) {
    const slug = index === 0 ? baseSlug : `${baseSlug}-${index + 1}`;
    let query = supabase
      .from('positions')
      .select('id')
      .eq('election_id', electionId)
      .eq('slug', slug)
      .limit(1);

    if (currentPositionId) {
      query = query.neq('id', currentPositionId);
    }

    const rows = assertNoError(await query, 'Position slug availability query') || [];

    if (!rows.length) {
      return slug;
    }
  }

  return `${baseSlug}-${Date.now()}`;
}

function sortPositions(positions, sortOrder) {
  return [...positions].sort((a, b) =>
    sortOrder === 'desc'
      ? Number(b.displayOrder) - Number(a.displayOrder)
      : Number(a.displayOrder) - Number(b.displayOrder),
  );
}

export const positionService = {
  async getAdminPositions({ electionId, expectedUserId, search = '', sortOrder = 'asc', status = 'all' }) {
    const supabase = requireSupabaseClient();
    await getAuthenticatedUser(supabase, expectedUserId);

    const [electionResponse, positionsResponse] = await Promise.all([
      supabase
        .from('elections')
        .select('id,title,slug,academic_session,status,voting_starts_at,voting_ends_at')
        .eq('id', electionId)
        .maybeSingle(),
      supabase
        .from('positions')
        .select('id,election_id,title,slug,description,display_order,seats_count,max_candidates,is_active,metadata,created_at,updated_at')
        .eq('election_id', electionId)
        .order('display_order', { ascending: sortOrder !== 'desc' }),
    ]);

    const election = assertNoError(electionResponse, 'Admin position election query');

    if (!election) {
      return {
        election: null,
        positions: [],
        statistics: {
          activeCount: 0,
          approvedCandidates: 0,
          candidateCount: 0,
          rejectedCandidates: 0,
          totalPositions: 0,
          totalSeats: 0,
          voteCount: 0,
        },
      };
    }

    const positionRows = assertNoError(positionsResponse, 'Admin positions query') || [];
    const positionIds = positionRows.map((position) => position.id);
    const [candidatesResponse, votesResponse] = positionIds.length
      ? await Promise.all([
          supabase
            .from('candidates')
            .select('id,election_id,position_id,status')
            .eq('election_id', electionId)
            .in('position_id', positionIds),
          supabase
            .from('votes')
            .select('id,election_id,position_id,candidate_id')
            .eq('election_id', electionId)
            .in('position_id', positionIds),
        ])
      : [{ data: [] }, { data: [] }];

    const candidates = assertNoError(candidatesResponse, 'Admin position candidates aggregate query') || [];
    const votes = assertNoError(votesResponse, 'Admin position votes aggregate query') || [];
    const allCandidatesByPosition = countBy(candidates, 'position_id');
    const approvedByPosition = countBy(candidates.filter((candidate) => candidate.status === 'approved'), 'position_id');
    const rejectedByPosition = countBy(candidates.filter((candidate) => candidate.status === 'rejected'), 'position_id');
    const votesByPosition = countBy(votes, 'position_id');
    const normalizedSearch = search.trim().toLowerCase();
    const mappedPositions = positionRows
      .map((position) =>
        mapPosition(position, {
          approvedCandidateCount: approvedByPosition[position.id] || 0,
          candidateCount: allCandidatesByPosition[position.id] || 0,
          rejectedCandidateCount: rejectedByPosition[position.id] || 0,
          voteCount: votesByPosition[position.id] || 0,
        }),
      )
      .filter((position) => {
        const matchesSearch =
          !normalizedSearch ||
          position.title.toLowerCase().includes(normalizedSearch) ||
          position.description.toLowerCase().includes(normalizedSearch) ||
          position.slug.toLowerCase().includes(normalizedSearch);
        const matchesStatus =
          status === 'all' ||
          (status === 'active' && position.isActive) ||
          (status === 'inactive' && !position.isActive);

        return matchesSearch && matchesStatus;
      });

    return {
      election: mapElection(election),
      positions: sortPositions(mappedPositions, sortOrder),
      statistics: {
        activeCount: mappedPositions.filter((position) => position.isActive).length,
        approvedCandidates: candidates.filter((candidate) => candidate.status === 'approved').length,
        candidateCount: candidates.length,
        rejectedCandidates: candidates.filter((candidate) => candidate.status === 'rejected').length,
        totalPositions: mappedPositions.length,
        totalSeats: mappedPositions.reduce((total, position) => total + Number(position.seats || 0), 0),
        voteCount: votes.length,
      },
    };
  },

  async getAdminPositionDetails(electionId, positionId, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    await getAuthenticatedUser(supabase, expectedUserId);

    const [electionResponse, positionResponse, candidatesResponse, votesResponse, auditResponse] = await Promise.all([
      supabase
        .from('elections')
        .select('id,title,slug,academic_session,status,voting_starts_at,voting_ends_at')
        .eq('id', electionId)
        .maybeSingle(),
      supabase
        .from('positions')
        .select('id,election_id,title,slug,description,display_order,seats_count,max_candidates,is_active,metadata,created_at,updated_at')
        .eq('election_id', electionId)
        .eq('id', positionId)
        .maybeSingle(),
      supabase
        .from('candidates')
        .select('id,election_id,position_id,user_id,display_name,slogan,image_path,status,submitted_at,approved_at,created_at,updated_at')
        .eq('election_id', electionId)
        .eq('position_id', positionId)
        .order('display_name', { ascending: true }),
      supabase
        .from('votes')
        .select('id,election_id,position_id,candidate_id,voter_id,cast_at')
        .eq('election_id', electionId)
        .eq('position_id', positionId),
      supabase
        .from('audit_logs')
        .select('id,actor_id,action,entity_type,entity_id,election_id,before_data,after_data,metadata,created_at')
        .eq('election_id', electionId)
        .eq('entity_id', positionId)
        .order('created_at', { ascending: false })
        .limit(8),
    ]);

    const election = assertNoError(electionResponse, 'Admin position details election query');
    const position = assertNoError(positionResponse, 'Admin position details query');

    if (!election || !position) {
      return null;
    }

    const candidates = assertNoError(candidatesResponse, 'Admin position details candidates query') || [];
    const votes = assertNoError(votesResponse, 'Admin position details votes query') || [];
    const auditLogs = assertNoError(auditResponse, 'Admin position details audit query') || [];
    const votesByCandidate = countBy(votes, 'candidate_id');
    const approvedCandidates = candidates.filter((candidate) => candidate.status === 'approved');
    const mappedPosition = mapPosition(position, {
      approvedCandidateCount: approvedCandidates.length,
      candidateCount: candidates.length,
      rejectedCandidateCount: candidates.filter((candidate) => candidate.status === 'rejected').length,
      voteCount: votes.length,
    });

    return {
      election: mapElection(election),
      position: mappedPosition,
      candidates: candidates.map((candidate) => mapCandidate(candidate, votesByCandidate)),
      approvedCandidates,
      recentAuditActivity: auditLogs.map(mapAuditLog),
      statistics: {
        approvedCandidates: approvedCandidates.length,
        rejectedCandidates: candidates.filter((candidate) => candidate.status === 'rejected').length,
        totalCandidates: candidates.length,
        totalVotes: votes.length,
      },
    };
  },

  async createAdminPosition(electionId, payload, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    const user = await getAuthenticatedUser(supabase, expectedUserId);
    const positionPayload = {
      ...buildPositionPayload(payload, electionId),
      slug: await getAvailableSlug(supabase, electionId, payload.slug || payload.title),
    };

    try {
      const position = assertNoError(
        await supabase.from('positions').insert(positionPayload).select('*').single(),
        'Create position',
      );

      await touchElectionSetup(supabase, electionId, user.id);
      await createAuditLog(supabase, {
        action: 'position.created',
        afterData: position,
        electionId,
        entityId: position.id,
        metadata: { slug: position.slug },
        userId: user.id,
      });

      return mapPosition(position);
    } catch (error) {
      throw mapDuplicateSlugError(error);
    }
  },

  async updateAdminPosition(electionId, positionId, payload, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    const user = await getAuthenticatedUser(supabase, expectedUserId);
    const currentPosition = assertNoError(
      await supabase
        .from('positions')
        .select('*')
        .eq('election_id', electionId)
        .eq('id', positionId)
        .maybeSingle(),
      'Current position query',
    );

    if (!currentPosition) {
      throw new Error('Position not found.');
    }

    const positionPayload = buildPositionPayload(payload, electionId);

    try {
      const position = assertNoError(
        await supabase
          .from('positions')
          .update(positionPayload)
          .eq('election_id', electionId)
          .eq('id', positionId)
          .select('*')
          .single(),
        'Update position',
      );

      await touchElectionSetup(supabase, electionId, user.id);
      await createAuditLog(supabase, {
        action: 'election.updated',
        afterData: position,
        beforeData: currentPosition,
        electionId,
        entityId: position.id,
        metadata: { changed_entity: 'position', slug: position.slug },
        userId: user.id,
      });

      return mapPosition(position);
    } catch (error) {
      throw mapDuplicateSlugError(error);
    }
  },
};
