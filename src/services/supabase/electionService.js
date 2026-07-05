import { BadgeCheck, CalendarDays, ClipboardCheck, FileText, Flag, Megaphone, ShieldCheck, Trophy, Vote } from 'lucide-react';
import { requireSupabaseClient } from '@/lib/supabaseClient.js';

const visibleStatuses = ['draft', 'scheduled', 'active', 'paused', 'completed', 'archived', 'cancelled'];
const filterableStatuses = ['all', 'scheduled', 'active', 'paused', 'completed', 'archived', 'cancelled'];
const adminStatuses = ['draft', 'scheduled', 'active', 'paused', 'completed', 'archived', 'cancelled'];
const managedTimelineEventTypes = ['nomination', 'campaign', 'voting'];
const candidateImageBucket = 'candidate-images';
const accentClasses = [
  'from-blue-600 via-cyan-400 to-white',
  'from-indigo-600 via-blue-400 to-cyan-200',
  'from-sky-600 via-emerald-300 to-white',
  'from-slate-700 via-blue-400 to-slate-100',
];

const timelineIconMap = {
  nomination: FileText,
  campaign: Megaphone,
  voting: Vote,
  results: Trophy,
  custom: CalendarDays,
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

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || 'CN';
}

function groupBy(items, key) {
  return items.reduce((groups, item) => {
    const groupKey = item[key];
    const current = groups.get(groupKey) || [];
    groups.set(groupKey, [...current, item]);
    return groups;
  }, new Map());
}

function uniqueCount(items, key) {
  return new Set(items.map((item) => item[key]).filter(Boolean)).size;
}

function getCandidateImageUrl(supabase, imagePath) {
  if (!imagePath) {
    return null;
  }

  if (/^https?:\/\//i.test(imagePath)) {
    return imagePath;
  }

  const { data } = supabase.storage.from(candidateImageBucket).getPublicUrl(imagePath);
  return data?.publicUrl || null;
}

function formatStatus(status = 'draft') {
  return status
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function normalizeStatus(status = 'draft') {
  const normalized = String(status).trim().toLowerCase().replace(/\s+/g, '_');
  return adminStatuses.includes(normalized) ? normalized : 'draft';
}

function slugify(value = '') {
  const slug = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return slug || `election-${Date.now()}`;
}

function toIsoOrNull(value) {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date.toISOString();
}

function requireIso(value, label) {
  const iso = toIsoOrNull(value);

  if (!iso) {
    throw new Error(`${label} is required.`);
  }

  return iso;
}

function validatePeriod(start, end, label, { required = false } = {}) {
  const startsAt = required ? requireIso(start, `${label} start date`) : toIsoOrNull(start);
  const endsAt = required ? requireIso(end, `${label} end date`) : toIsoOrNull(end);

  if ((startsAt && !endsAt) || (!startsAt && endsAt)) {
    throw new Error(`${label} requires both start and end dates.`);
  }

  if (startsAt && endsAt && new Date(startsAt) >= new Date(endsAt)) {
    throw new Error(`${label} end date must be after the start date.`);
  }

  return { endsAt, startsAt };
}

function validateElectionPayload(payload) {
  const nomination = validatePeriod(payload.nominationStartsAt, payload.nominationEndsAt, 'Nomination period');
  const campaign = validatePeriod(payload.campaignStartsAt, payload.campaignEndsAt, 'Campaign period');
  const voting = validatePeriod(payload.votingStartsAt, payload.votingEndsAt, 'Voting period', { required: true });

  if (nomination.endsAt && campaign.startsAt && new Date(nomination.endsAt) > new Date(campaign.startsAt)) {
    throw new Error('Nomination must end before campaign starts.');
  }

  if (nomination.endsAt && !campaign.startsAt && new Date(nomination.endsAt) > new Date(voting.startsAt)) {
    throw new Error('Nomination must end before voting starts.');
  }

  if (campaign.endsAt && new Date(campaign.endsAt) > new Date(voting.startsAt)) {
    throw new Error('Campaign must end before voting starts.');
  }

  return { campaign, nomination, voting };
}

function mapSettings(settings = []) {
  return settings.reduce((mapped, setting) => {
    mapped[setting.key] = setting.value;
    return mapped;
  }, {});
}

function buildTimelineRows(electionId, payload, periods) {
  return compact([
    periods.nomination.startsAt && {
      election_id: electionId,
      event_type: 'nomination',
      title: 'Candidate Nomination',
      starts_at: periods.nomination.startsAt,
      ends_at: periods.nomination.endsAt,
      metadata: { source: 'admin_form' },
    },
    periods.campaign.startsAt && {
      election_id: electionId,
      event_type: 'campaign',
      title: 'Campaign Period',
      starts_at: periods.campaign.startsAt,
      ends_at: periods.campaign.endsAt,
      metadata: { source: 'admin_form' },
    },
    {
      election_id: electionId,
      event_type: 'voting',
      title: 'Voting Period',
      starts_at: periods.voting.startsAt,
      ends_at: periods.voting.endsAt,
      metadata: { source: 'admin_form' },
    },
    payload.resultsPublishedAt && {
      election_id: electionId,
      event_type: 'results',
      title: 'Results Publication',
      starts_at: requireIso(payload.resultsPublishedAt, 'Results publication date'),
      metadata: { source: 'admin_form' },
    },
  ]);
}

function buildElectionSettingsRows(electionId, payload, userId) {
  return [
    {
      election_id: electionId,
      key: 'visibility',
      value: { scope: payload.visibility || 'admin_only' },
      description: 'Controls where this election is visible.',
      updated_by: userId,
    },
    {
      election_id: electionId,
      key: 'results_visibility',
      value: { mode: payload.resultVisibility || 'after_review' },
      description: 'Controls when election results should be visible.',
      updated_by: userId,
    },
    {
      election_id: electionId,
      key: 'candidate_approval_required',
      value: { enabled: payload.candidateApprovalRequired !== false },
      description: 'Requires admin approval before candidates appear on ballots.',
      updated_by: userId,
    },
  ];
}

function buildElectionInsertPayload(payload, periods, userId, slug) {
  return {
    title: payload.title.trim(),
    slug,
    description: payload.description?.trim() || null,
    academic_session: payload.academicSession?.trim() || null,
    status: normalizeStatus(payload.status),
    nomination_starts_at: periods.nomination.startsAt,
    nomination_ends_at: periods.nomination.endsAt,
    campaign_starts_at: periods.campaign.startsAt,
    campaign_ends_at: periods.campaign.endsAt,
    voting_starts_at: periods.voting.startsAt,
    voting_ends_at: periods.voting.endsAt,
    results_published_at: toIsoOrNull(payload.resultsPublishedAt),
    timezone: payload.timezone || 'Africa/Lagos',
    rules: {
      election_type: payload.type || 'General',
      instructions: payload.rules || '',
      max_selections_per_position: Number(payload.maxSelectionsPerPosition || 1),
      visibility: payload.visibility || 'admin_only',
      result_visibility: payload.resultVisibility || 'after_review',
    },
    created_by: userId,
    updated_by: userId,
  };
}

function buildElectionUpdatePayload(payload, periods, userId) {
  return {
    title: payload.title.trim(),
    description: payload.description?.trim() || null,
    academic_session: payload.academicSession?.trim() || null,
    status: normalizeStatus(payload.status),
    nomination_starts_at: periods.nomination.startsAt,
    nomination_ends_at: periods.nomination.endsAt,
    campaign_starts_at: periods.campaign.startsAt,
    campaign_ends_at: periods.campaign.endsAt,
    voting_starts_at: periods.voting.startsAt,
    voting_ends_at: periods.voting.endsAt,
    results_published_at: toIsoOrNull(payload.resultsPublishedAt),
    timezone: payload.timezone || 'Africa/Lagos',
    rules: {
      election_type: payload.type || 'General',
      instructions: payload.rules || '',
      max_selections_per_position: Number(payload.maxSelectionsPerPosition || 1),
      visibility: payload.visibility || 'admin_only',
      result_visibility: payload.resultVisibility || 'after_review',
    },
    updated_by: userId,
  };
}

function countBy(items, key) {
  return items.reduce((counts, item) => {
    const countKey = item[key];
    counts[countKey] = (counts[countKey] || 0) + 1;
    return counts;
  }, {});
}

function getVotingProgress(election, now = new Date()) {
  const start = new Date(election.voting_starts_at).getTime();
  const end = new Date(election.voting_ends_at).getTime();

  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
    return 0;
  }

  if (now.getTime() <= start) {
    return 0;
  }

  if (now.getTime() >= end) {
    return 100;
  }

  return Math.round(((now.getTime() - start) / (end - start)) * 100);
}

function mapAdminElectionRow(election, aggregates = {}) {
  const positionsCount = aggregates.positionsCount || 0;
  const approvedCandidatesCount = aggregates.approvedCandidatesCount || 0;
  const votesCount = aggregates.votesCount || 0;
  const turnout = 0;
  const rules = election.rules || {};
  const settings = mapSettings(election.election_settings || []);

  return {
    id: election.id,
    title: election.title,
    slug: election.slug,
    description: election.description || '',
    academicSession: election.academic_session || 'Not set',
    status: formatStatus(election.status),
    statusRaw: election.status,
    type: rules.election_type || 'General',
    rules: rules.instructions || '',
    settings,
    visibility: rules.visibility || settings.visibility?.scope || 'admin_only',
    resultVisibility: rules.result_visibility || settings.results_visibility?.mode || 'after_review',
    nominationStartsAt: election.nomination_starts_at,
    nominationEndsAt: election.nomination_ends_at,
    campaignStartsAt: election.campaign_starts_at,
    campaignEndsAt: election.campaign_ends_at,
    votingStartsAt: election.voting_starts_at,
    votingEndsAt: election.voting_ends_at,
    resultsPublishedAt: election.results_published_at,
    startDate: election.voting_starts_at,
    endDate: election.voting_ends_at,
    timezone: election.timezone || 'Africa/Lagos',
    positionsCount,
    approvedCandidatesCount,
    candidatesCount: approvedCandidatesCount,
    votesCount,
    votesCast: votesCount,
    totalVotes: votesCount,
    totalVoters: 0,
    turnout,
    votingProgress: getVotingProgress(election),
    createdAt: election.created_at,
    updatedAt: election.updated_at,
    createdBy: election.created_by,
    updatedBy: election.updated_by,
  };
}

function mapAdminTimelineEvent(event) {
  return {
    description: event.ends_at
      ? `${new Date(event.starts_at).toLocaleDateString()} - ${new Date(event.ends_at).toLocaleDateString()}`
      : new Date(event.starts_at).toLocaleDateString(),
    endsAt: event.ends_at,
    eventType: event.event_type,
    id: event.id,
    startsAt: event.starts_at,
    title: event.title,
    metadata: event.metadata || {},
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

async function createAuditLog(supabase, { action, afterData, beforeData, electionId, entityId, metadata, userId }) {
  const response = await supabase.from('audit_logs').insert({
    actor_id: userId,
    action,
    entity_type: 'election',
    entity_id: entityId || electionId,
    election_id: electionId,
    before_data: beforeData || null,
    after_data: afterData || null,
    metadata: metadata || {},
  });

  assertOptionalNoError(response, 'Election audit log insert');
}

async function getAvailableSlug(supabase, title, currentElectionId) {
  const baseSlug = slugify(title);

  for (let index = 0; index < 25; index += 1) {
    const slug = index === 0 ? baseSlug : `${baseSlug}-${index + 1}`;
    let query = supabase.from('elections').select('id').eq('slug', slug).limit(1);

    if (currentElectionId) {
      query = query.neq('id', currentElectionId);
    }

    const rows = assertNoError(await query, 'Election slug availability query') || [];

    if (!rows.length) {
      return slug;
    }
  }

  return `${baseSlug}-${Date.now()}`;
}

async function replaceManagedTimelineEvents(supabase, electionId, rows) {
  assertNoError(
    await supabase
      .from('election_timeline_events')
      .delete()
      .eq('election_id', electionId)
      .in('event_type', managedTimelineEventTypes),
    'Election managed timeline cleanup',
  );

  if (!rows.length) {
    return [];
  }

  return assertNoError(
    await supabase.from('election_timeline_events').insert(rows).select('*'),
    'Election managed timeline insert',
  ) || [];
}

async function upsertElectionSettings(supabase, electionId, payload, userId) {
  const rows = buildElectionSettingsRows(electionId, payload, userId);

  return assertNoError(
    await supabase.from('election_settings').upsert(rows, { onConflict: 'election_id,key' }).select('*'),
    'Election settings upsert',
  ) || [];
}

function getDerivedStatus(election, now = new Date()) {
  const status = normalizeStatus(election.status);

  if (['draft', 'archived', 'cancelled', 'paused'].includes(status)) {
    return status;
  }

  if (status === 'completed' || new Date(election.voting_ends_at) < now) {
    return 'completed';
  }

  if (new Date(election.voting_starts_at) <= now && new Date(election.voting_ends_at) >= now) {
    return 'active';
  }

  if (status === 'scheduled' || new Date(election.voting_starts_at) > now) {
    return 'scheduled';
  }

  return status;
}

function participationState(votesCompleted, totalVotesRequired) {
  if (!totalVotesRequired || votesCompleted === 0) {
    return 'not_participated';
  }

  if (votesCompleted >= totalVotesRequired) {
    return 'completed';
  }

  return 'in_progress';
}

function timelineStatus(election, now = new Date()) {
  const status = getDerivedStatus(election, now);

  if (status === 'draft') {
    return 'Draft';
  }

  if (status === 'paused') {
    return 'Voting paused';
  }

  if (status === 'cancelled') {
    return 'Cancelled';
  }

  if (status === 'archived') {
    return 'Archived';
  }

  if (status === 'completed') {
    return election.results_published_at ? 'Results published' : 'Voting closed';
  }

  if (status === 'scheduled') {
    return 'Voting scheduled';
  }

  if (status === 'active') {
    return 'Voting active';
  }

  return 'Timeline visible';
}

function mapTimelineEvent(event) {
  const Icon = timelineIconMap[event.event_type] || CalendarDays;

  return {
    description: event.ends_at
      ? `${new Date(event.starts_at).toLocaleDateString()} - ${new Date(event.ends_at).toLocaleDateString()}`
      : new Date(event.starts_at).toLocaleDateString(),
    endsAt: event.ends_at,
    eventType: event.event_type,
    icon: Icon,
    id: event.id,
    startsAt: event.starts_at,
    title: event.title,
  };
}

function getManifestoPreview(manifesto = '') {
  return manifesto.replace(/\s+/g, ' ').trim().slice(0, 150);
}

function mapCandidates(supabase, candidates, positionsById = new Map()) {
  return candidates.map((candidate) => {
    const position = positionsById.get(candidate.position_id);

    return {
      bio: candidate.bio,
      displayName: candidate.display_name,
      id: candidate.id,
      imagePath: candidate.image_path,
      imageUrl: getCandidateImageUrl(supabase, candidate.image_path),
      initials: getInitials(candidate.display_name),
      manifesto: candidate.manifesto,
      manifestoPreview: getManifestoPreview(candidate.manifesto),
      name: candidate.display_name,
      party: candidate.slogan || 'No slogan provided',
      position: position?.title || 'Candidate',
      positionId: candidate.position_id,
      slogan: candidate.slogan,
    };
  });
}

function mapElectionRules(rules) {
  if (Array.isArray(rules)) {
    return rules.map((rule) => String(rule).trim()).filter(Boolean);
  }

  if (!rules || typeof rules !== 'object') {
    return [];
  }

  const instructions = rules.instructions;
  const instructionRules =
    typeof instructions === 'string'
      ? instructions
          .split(/\n|;/)
          .map((rule) => rule.trim())
          .filter(Boolean)
      : [];

  const metadataRules = Object.entries(rules)
    .filter(([key, value]) => key !== 'instructions' && value !== null && value !== undefined && value !== '')
    .map(([key, value]) => {
      const label = formatStatus(key);
      const renderedValue = typeof value === 'object' ? JSON.stringify(value) : String(value);
      return `${label}: ${renderedValue}`;
    });

  return [...instructionRules, ...metadataRules];
}

function mapPositions(positions, candidateCountsByPosition = {}) {
  return positions.map((position) => ({
    candidateCount: candidateCountsByPosition[position.id] || 0,
    description: position.description || '',
    id: position.id,
    isActive: Boolean(position.is_active),
    seatsCount: position.seats_count || 1,
    title: position.title,
  }));
}

function mapElectionRow({
  candidates = [],
  election,
  index = 0,
  positions = [],
  resultSnapshots = [],
  supabase,
  timelineEvents = [],
  votes = [],
}) {
  const now = new Date();
  const votesForElection = votes.filter((vote) => vote.election_id === election.id);
  const votesCompleted = uniqueCount(votesForElection, 'position_id');
  const filterStatus = getDerivedStatus(election, now);
  const positionsById = new Map(positions.map((position) => [position.id, position]));
  const approvedCandidates = mapCandidates(supabase, candidates, positionsById);
  const latestSnapshot = resultSnapshots[0];
  const candidateCountsByPosition = countBy(candidates, 'position_id');
  const positionsDetailed = mapPositions(positions, candidateCountsByPosition);

  return {
    accent: accentClasses[index % accentClasses.length],
    academicSession: election.academic_session || 'Current',
    candidates: approvedCandidates.slice(0, 6),
    candidatesCount: approvedCandidates.length,
    category: filterStatus === 'active' ? 'Active elections' : filterStatus === 'scheduled' ? 'Upcoming elections' : 'Election archive',
    createdAt: election.created_at,
    description: election.description || 'Election details will appear here when published.',
    id: election.id,
    participation: participationState(votesCompleted, positions.length),
    positions: positions.map((position) => position.title),
    positionsDetailed,
    positionsCount: positions.length,
    resultStatus: latestSnapshot?.is_published ? 'Published' : 'Not published',
    resultsPublishedAt: latestSnapshot?.published_at || election.results_published_at,
    rules: mapElectionRules(election.rules),
    filterStatus,
    status: filterStatus,
    statusRaw: election.status,
    timelineEvents: timelineEvents.map(mapTimelineEvent),
    timelineStatus: timelineStatus(election, now),
    title: election.title,
    totalVotesRequired: positions.length,
    votesCompleted,
    votingEndsAt: election.voting_ends_at,
    votingStartsAt: election.voting_starts_at,
  };
}

async function getElectionRelatedRows(supabase, electionIds, userId) {
  if (!electionIds.length) {
    return {
      candidates: [],
      positions: [],
      resultSnapshots: [],
      timelineEvents: [],
      votes: [],
    };
  }

  const [positionsResponse, candidatesResponse, timelineResponse, resultSnapshotsResponse, votesResponse] =
    await Promise.all([
      supabase
        .from('positions')
        .select('id,election_id,title,description,display_order,seats_count,is_active')
        .in('election_id', electionIds)
        .order('display_order', { ascending: true }),
      supabase
        .from('candidates')
        .select('id,election_id,position_id,display_name,slogan,bio,manifesto,image_path,status')
        .in('election_id', electionIds)
        .eq('status', 'approved')
        .order('display_name', { ascending: true }),
      supabase
        .from('election_timeline_events')
        .select('id,election_id,event_type,title,starts_at,ends_at,metadata')
        .in('election_id', electionIds)
        .order('starts_at', { ascending: true }),
      supabase
        .from('result_snapshots')
        .select('id,election_id,is_published,published_at,generated_at,total_votes,statistics')
        .in('election_id', electionIds)
        .order('generated_at', { ascending: false }),
      supabase
        .from('votes')
        .select('id,election_id,position_id,cast_at')
        .eq('voter_id', userId)
        .in('election_id', electionIds),
    ]);

  return {
    candidates: assertNoError(candidatesResponse, 'Approved candidates query') || [],
    positions: assertNoError(positionsResponse, 'Election positions query') || [],
    resultSnapshots: assertNoError(resultSnapshotsResponse, 'Election result snapshots query') || [],
    timelineEvents: assertNoError(timelineResponse, 'Election timeline query') || [],
    votes: assertNoError(votesResponse, 'Student votes query') || [],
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
    throw new Error('No authenticated Supabase user is available for elections.');
  }

  if (expectedUserId && expectedUserId !== user.id) {
    throw new Error('Authenticated user changed before the elections request completed.');
  }

  return user;
}

export const electionService = {
	  async getElections({ expectedUserId } = {}) {
	    const supabase = requireSupabaseClient();
	    const user = await getAuthenticatedUser(supabase, expectedUserId);
	
	    const elections = assertNoError(
	      await supabase
	        .from('elections')
	        .select(`
	          id,
	          title,
	          description,
	          academic_session,
	          status,
	          nomination_starts_at,
	          nomination_ends_at,
	          campaign_starts_at,
	          campaign_ends_at,
	          voting_starts_at,
	          voting_ends_at,
	          results_published_at,
	          rules,
	          created_at
	        `)
	        .in('status', visibleStatuses)
	        .order('voting_starts_at', { ascending: true }),
	      'Elections query',
	    ) || [];
	    const electionIds = elections.map((election) => election.id);
	    const { candidates, positions, resultSnapshots, timelineEvents, votes } = await getElectionRelatedRows(
	      supabase,
	      electionIds,
	      user.id,
	    );
	    const positionsByElection = groupBy(positions.filter((position) => position.is_active), 'election_id');
	    const candidatesByElection = groupBy(candidates, 'election_id');
	    const timelineByElection = groupBy(timelineEvents, 'election_id');
	    const snapshotsByElection = groupBy(resultSnapshots, 'election_id');
	
	    return elections.map((election, index) =>
	      mapElectionRow({
	        candidates: candidatesByElection.get(election.id) || [],
	        election,
	        index,
	        positions: positionsByElection.get(election.id) || [],
	        resultSnapshots: [...(snapshotsByElection.get(election.id) || [])].sort(
	          (a, b) => new Date(b.generated_at || b.published_at || 0) - new Date(a.generated_at || a.published_at || 0),
	        ),
	        supabase,
	        timelineEvents: [...(timelineByElection.get(election.id) || [])].sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at)),
	        votes,
	      }),
	    );
  },

  async getElectionDetails(electionId, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    const user = await getAuthenticatedUser(supabase, expectedUserId);

    const [
      electionResponse,
      positionsResponse,
      timelineResponse,
      candidatesResponse,
      votesResponse,
      settingsResponse,
      resultSnapshotsResponse,
    ] = await Promise.all([
      supabase
        .from('elections')
        .select('*')
        .eq('id', electionId)
        .in('status', visibleStatuses)
        .maybeSingle(),
	      supabase
	        .from('positions')
	        .select('id,election_id,title,description,display_order,seats_count,is_active')
	        .eq('election_id', electionId)
	        .eq('is_active', true)
        .order('display_order', { ascending: true }),
      supabase
        .from('election_timeline_events')
        .select('id,election_id,event_type,title,starts_at,ends_at,metadata')
        .eq('election_id', electionId)
        .order('starts_at', { ascending: true }),
	      supabase
	        .from('candidates')
	        .select('id,election_id,position_id,display_name,slogan,bio,manifesto,image_path,campaign_links,status')
        .eq('election_id', electionId)
        .eq('status', 'approved')
        .order('display_name', { ascending: true }),
      supabase
        .from('votes')
        .select('id,election_id,position_id,cast_at')
        .eq('voter_id', user.id)
        .eq('election_id', electionId),
      supabase
        .from('election_settings')
        .select('key,value,description')
        .eq('election_id', electionId),
      supabase
        .from('result_snapshots')
        .select('id,is_published,published_at,generated_at,total_votes,statistics')
        .eq('election_id', electionId)
        .order('generated_at', { ascending: false }),
    ]);

    const election = assertNoError(electionResponse, 'Election details query');

    if (!election) {
      return null;
    }

    const positions = assertNoError(positionsResponse, 'Election positions query') || [];
    const timelineEvents = assertNoError(timelineResponse, 'Election timeline query') || [];
    const candidates = assertNoError(candidatesResponse, 'Election candidates query') || [];
    const votes = assertNoError(votesResponse, 'Election votes query') || [];
    const settings = assertNoError(settingsResponse, 'Election settings query') || [];
    const resultSnapshots = assertNoError(resultSnapshotsResponse, 'Election result snapshots query') || [];
    const resultSnapshotIds = resultSnapshots.map((snapshot) => snapshot.id);
    const resultCandidateTotals = resultSnapshotIds.length
      ? assertNoError(
          await supabase
            .from('result_candidate_totals')
            .select('id,snapshot_id,election_id,position_id,candidate_id,total_votes,rank,vote_percentage')
            .eq('election_id', electionId)
            .in('snapshot_id', resultSnapshotIds),
          'Election result totals query',
        ) || []
      : [];

    return {
	      ...mapElectionRow({
	        candidates,
	        election,
	        positions,
	        resultSnapshots,
	        supabase,
	        timelineEvents,
	        votes,
	      }),
	      settings,
	      resultCandidateTotals,
	      candidatesByPosition: Object.fromEntries(
	        groupBy(mapCandidates(supabase, candidates, new Map(positions.map((position) => [position.id, position]))), 'position').entries(),
	      ),
      highlights: [
        { label: 'Secure voting', icon: ShieldCheck },
        { label: 'Verified voters', icon: BadgeCheck },
        { label: 'Audit ready', icon: ClipboardCheck },
        { label: 'Official schedule', icon: CalendarDays },
        { label: resultSnapshots.some((snapshot) => snapshot.is_published) ? 'Results published' : 'Results pending', icon: Flag },
      ],
    };
  },

  async getAdminElections({ expectedUserId, page = 1, pageSize = 10, search = '', sortBy = 'updated_desc', status = 'all' } = {}) {
    const supabase = requireSupabaseClient();
    await getAuthenticatedUser(supabase, expectedUserId);

    const normalizedStatus = normalizeStatus(status);
    const from = Math.max(page - 1, 0) * pageSize;
    const to = from + pageSize - 1;
    const sortOptions = {
      created_asc: ['created_at', true],
      created_desc: ['created_at', false],
      title_asc: ['title', true],
      title_desc: ['title', false],
      updated_asc: ['updated_at', true],
      updated_desc: ['updated_at', false],
      voting_asc: ['voting_starts_at', true],
      voting_desc: ['voting_starts_at', false],
    };
    const [sortColumn, ascending] = sortOptions[sortBy] || sortOptions.updated_desc;

    let query = supabase
      .from('elections')
      .select(
        `
          id,
          title,
          slug,
          description,
          academic_session,
          status,
          nomination_starts_at,
          nomination_ends_at,
          campaign_starts_at,
          campaign_ends_at,
          voting_starts_at,
          voting_ends_at,
          results_published_at,
          timezone,
          rules,
          created_by,
          updated_by,
          created_at,
          updated_at,
          election_settings(id,key,value,description,updated_at)
        `,
        { count: 'exact' },
      )
      .order(sortColumn, { ascending, nullsFirst: false })
      .range(from, to);

    if (status !== 'all' && adminStatuses.includes(normalizedStatus)) {
      query = query.eq('status', normalizedStatus);
    }

    const trimmedSearch = search.trim();

    if (trimmedSearch) {
      const safeSearch = trimmedSearch.replace(/[%,()]/g, ' ');
      query = query.or(
        `title.ilike.%${safeSearch}%,slug.ilike.%${safeSearch}%,academic_session.ilike.%${safeSearch}%`,
      );
    }

    const response = await query;
    const rows = assertNoError(response, 'Admin elections query') || [];
    const electionIds = rows.map((election) => election.id);

    const [positionsResponse, candidatesResponse, votesResponse] = electionIds.length
      ? await Promise.all([
          supabase.from('positions').select('id,election_id,is_active').in('election_id', electionIds),
          supabase.from('candidates').select('id,election_id,status').in('election_id', electionIds).eq('status', 'approved'),
          supabase.from('votes').select('id,election_id').in('election_id', electionIds),
        ])
      : [{ data: [] }, { data: [] }, { data: [] }];

    const positions = assertNoError(positionsResponse, 'Admin election positions aggregate query') || [];
    const candidates = assertNoError(candidatesResponse, 'Admin election candidates aggregate query') || [];
    const votes = assertNoError(votesResponse, 'Admin election votes aggregate query') || [];
    const positionsByElection = countBy(positions.filter((position) => position.is_active), 'election_id');
    const candidatesByElection = countBy(candidates, 'election_id');
    const votesByElection = countBy(votes, 'election_id');

    return {
      elections: rows.map((election) =>
        mapAdminElectionRow(election, {
          approvedCandidatesCount: candidatesByElection[election.id] || 0,
          positionsCount: positionsByElection[election.id] || 0,
          votesCount: votesByElection[election.id] || 0,
        }),
      ),
      page,
      pageSize,
      totalCount: response.count || 0,
      totalPages: Math.max(Math.ceil((response.count || 0) / pageSize), 1),
    };
  },

  async getAdminElectionDetails(electionId, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    await getAuthenticatedUser(supabase, expectedUserId);

    const [
      electionResponse,
      positionsResponse,
      candidatesResponse,
      votesResponse,
      settingsResponse,
      timelineResponse,
      auditResponse,
      resultSnapshotsResponse,
    ] = await Promise.all([
      supabase
        .from('elections')
        .select('*')
        .eq('id', electionId)
        .maybeSingle(),
      supabase
        .from('positions')
        .select('id,election_id,title,description,display_order,is_active,created_at,updated_at')
        .eq('election_id', electionId)
        .order('display_order', { ascending: true }),
      supabase
        .from('candidates')
        .select('id,election_id,position_id,user_id,display_name,slogan,bio,manifesto,image_path,status,approved_at,submitted_at,created_at')
        .eq('election_id', electionId)
        .order('display_name', { ascending: true }),
      supabase
        .from('votes')
        .select('id,election_id,position_id,candidate_id,voter_id,cast_at')
        .eq('election_id', electionId),
      supabase
        .from('election_settings')
        .select('id,election_id,key,value,description,updated_by,created_at,updated_at')
        .eq('election_id', electionId)
        .order('key', { ascending: true }),
      supabase
        .from('election_timeline_events')
        .select('id,election_id,event_type,title,starts_at,ends_at,metadata,created_at,updated_at')
        .eq('election_id', electionId)
        .order('starts_at', { ascending: true }),
      supabase
        .from('audit_logs')
        .select('id,actor_id,action,entity_type,entity_id,election_id,before_data,after_data,metadata,created_at')
        .eq('election_id', electionId)
        .order('created_at', { ascending: false })
        .limit(8),
      supabase
        .from('result_snapshots')
        .select('id,is_published,published_at,generated_at,total_votes,statistics')
        .eq('election_id', electionId)
        .order('generated_at', { ascending: false, nullsFirst: false }),
    ]);

    const election = assertNoError(electionResponse, 'Admin election details query');

    if (!election) {
      return null;
    }

    const positions = assertNoError(positionsResponse, 'Admin election positions query') || [];
    const candidates = assertNoError(candidatesResponse, 'Admin election candidates query') || [];
    const votes = assertNoError(votesResponse, 'Admin election votes query') || [];
    const settings = assertNoError(settingsResponse, 'Admin election settings query') || [];
    const timelineEvents = assertNoError(timelineResponse, 'Admin election timeline query') || [];
    const auditLogs = assertNoError(auditResponse, 'Admin election audit query') || [];
    const resultSnapshots = assertNoError(resultSnapshotsResponse, 'Admin election result snapshots query') || [];
    const approvedCandidates = candidates.filter((candidate) => candidate.status === 'approved');
    const votesByCandidate = countBy(votes, 'candidate_id');
    const votesByPosition = countBy(votes, 'position_id');
    const positionsById = new Map(positions.map((position) => [position.id, position]));
    const row = mapAdminElectionRow(
      { ...election, election_settings: settings },
      {
        approvedCandidatesCount: approvedCandidates.length,
        positionsCount: positions.filter((position) => position.is_active).length,
        votesCount: votes.length,
      },
    );

    return {
      ...row,
      positions: positions.map((position) => ({
        ...position,
        votesCount: votesByPosition[position.id] || 0,
        candidatesCount: approvedCandidates.filter((candidate) => candidate.position_id === position.id).length,
      })),
      approvedCandidates: approvedCandidates.map((candidate) => ({
        ...candidate,
        positionTitle: positionsById.get(candidate.position_id)?.title || 'Unassigned position',
        votesCount: votesByCandidate[candidate.id] || 0,
      })),
      candidatesByPosition: Object.fromEntries(
        groupBy(
          approvedCandidates.map((candidate) => ({
            ...candidate,
            positionTitle: positionsById.get(candidate.position_id)?.title || 'Unassigned position',
            votesCount: votesByCandidate[candidate.id] || 0,
          })),
          'positionTitle',
        ).entries(),
      ),
      settingsList: settings,
      timelineEvents: timelineEvents.map(mapAdminTimelineEvent),
      recentAuditActivity: auditLogs.map(mapAuditLog),
      resultStatus: resultSnapshots.some((snapshot) => snapshot.is_published) ? 'Published' : 'Not published',
      resultSnapshots,
      turnout: 0,
      votingProgress: getVotingProgress(election),
      statistics: {
        totalPositions: positions.filter((position) => position.is_active).length,
        totalApprovedCandidates: approvedCandidates.length,
        totalVotesCast: votes.length,
        turnout: 0,
        votingProgress: getVotingProgress(election),
      },
    };
  },

  async createAdminElection(payload, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    const user = await getAuthenticatedUser(supabase, expectedUserId);
    const periods = validateElectionPayload(payload);
    const slug = await getAvailableSlug(supabase, payload.title);
    const electionPayload = buildElectionInsertPayload(payload, periods, user.id, slug);
    const election = assertNoError(
      await supabase.from('elections').insert(electionPayload).select('*').single(),
      'Create election',
    );
    const timelineRows = buildTimelineRows(election.id, payload, periods);

    if (timelineRows.length) {
      assertNoError(
        await supabase.from('election_timeline_events').insert(timelineRows),
        'Create election timeline events',
      );
    }

    await upsertElectionSettings(supabase, election.id, payload, user.id);
    await createAuditLog(supabase, {
      action: 'election.created',
      afterData: election,
      electionId: election.id,
      entityId: election.id,
      metadata: { slug: election.slug },
      userId: user.id,
    });

    return mapAdminElectionRow(election);
  },

  async updateAdminElection(electionId, payload, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    const user = await getAuthenticatedUser(supabase, expectedUserId);
    const currentElection = assertNoError(
      await supabase.from('elections').select('*').eq('id', electionId).maybeSingle(),
      'Current election query',
    );

    if (!currentElection) {
      throw new Error('Election not found.');
    }

    const periods = validateElectionPayload(payload);
    const shouldUpdateSlug = payload.title?.trim() && payload.title.trim() !== currentElection.title;
    const updatePayload = {
      ...buildElectionUpdatePayload(payload, periods, user.id),
      ...(shouldUpdateSlug ? { slug: await getAvailableSlug(supabase, payload.title, electionId) } : {}),
    };
    const election = assertNoError(
      await supabase.from('elections').update(updatePayload).eq('id', electionId).select('*').single(),
      'Update election',
    );
    const timelineRows = buildTimelineRows(election.id, payload, periods);

    await replaceManagedTimelineEvents(supabase, election.id, timelineRows);
    await upsertElectionSettings(supabase, election.id, payload, user.id);
    await createAuditLog(supabase, {
      action: currentElection.status !== election.status ? 'election.status_changed' : 'election.updated',
      afterData: election,
      beforeData: currentElection,
      electionId: election.id,
      entityId: election.id,
      metadata:
        currentElection.status !== election.status
          ? { from_status: currentElection.status, to_status: election.status }
          : { slug: election.slug },
      userId: user.id,
    });

    return mapAdminElectionRow(election);
  },

  async updateAdminElectionStatus(electionId, status, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    const user = await getAuthenticatedUser(supabase, expectedUserId);
    const normalizedStatus = normalizeStatus(status);
    const currentElection = assertNoError(
      await supabase.from('elections').select('*').eq('id', electionId).maybeSingle(),
      'Current election status query',
    );

    if (!currentElection) {
      throw new Error('Election not found.');
    }

    const election = assertNoError(
      await supabase
        .from('elections')
        .update({ status: normalizedStatus, updated_by: user.id })
        .eq('id', electionId)
        .select('*')
        .single(),
      'Update election status',
    );

    await createAuditLog(supabase, {
      action: 'election.status_changed',
      afterData: election,
      beforeData: currentElection,
      electionId: election.id,
      entityId: election.id,
      metadata: { from_status: currentElection.status, to_status: election.status },
      userId: user.id,
    });

    return mapAdminElectionRow(election);
  },

  filterableStatuses,
  adminStatuses,
};
