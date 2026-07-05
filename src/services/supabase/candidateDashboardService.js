import { requireSupabaseClient } from '@/lib/supabaseClient.js';

const candidateImageBucket = 'candidate-images';

const defaultPreferences = {
  activityReview: true,
  adminMessages: true,
  campaignVisibility: true,
  draftAutosave: true,
  electionReminders: true,
  engagementDigest: false,
  loginAlerts: true,
  mediaReview: true,
  profileDisplay: true,
  publicProfile: true,
  quietPeriodLock: true,
  showContactInfo: false,
  showSocialLinks: true,
  twoFactor: false,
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
    return [];
  }

  return response.data;
}

function compact(items) {
  return items.filter(Boolean);
}

function safeNumber(value, fallback = 0) {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : fallback;
}

function titleCase(value = '') {
  return String(value || '')
    .replaceAll('_', ' ')
    .replaceAll('.', ' ')
    .split(' ')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function fullName(profile, fallback = 'Candidate') {
  const name = [profile?.first_name, profile?.last_name].filter(Boolean).join(' ').trim();
  return name || profile?.email?.split('@')[0] || fallback;
}

function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || 'CD';
}

function getCampaignLinks(candidate = {}, profile = {}) {
  const links = candidate.campaign_links && typeof candidate.campaign_links === 'object' ? candidate.campaign_links : {};

  return {
    bannerImage: links.bannerImage || links.banner_image || '',
    email: links.email || profile.email || '',
    instagram: links.instagram || '',
    linkedin: links.linkedin || '',
    phone: links.phone || profile.phone || '',
    website: links.website || '',
  };
}

function getImageUrl(supabase, imagePath, profile) {
  const path = imagePath || profile?.avatar_path;

  if (!path) {
    return '';
  }

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  const { data } = supabase.storage.from(candidateImageBucket).getPublicUrl(path);
  return data?.publicUrl || '';
}

function completionPercentage(candidate, profile, verification) {
  const links = getCampaignLinks(candidate, profile);
  const fields = [
    candidate?.display_name,
    candidate?.slogan,
    candidate?.bio,
    candidate?.manifesto,
    candidate?.image_path || profile?.avatar_path,
    links.email,
    links.phone,
    links.website || links.instagram || links.linkedin,
    verification?.department,
    verification?.level,
  ];

  return Math.round((fields.filter(Boolean).length / fields.length) * 100);
}

function getElectionState(election) {
  const now = Date.now();
  const starts = election?.voting_starts_at ? new Date(election.voting_starts_at).getTime() : null;
  const ends = election?.voting_ends_at ? new Date(election.voting_ends_at).getTime() : null;

  if (!election) {
    return { countdownLabel: 'No election assigned', status: 'Unavailable', votingProgress: 0 };
  }

  if (starts && now < starts) {
    return { countdownLabel: 'Voting opens in', status: titleCase(election.status), votingProgress: 0 };
  }

  if (starts && ends && now >= starts && now <= ends) {
    const progress = Math.round(((now - starts) / Math.max(ends - starts, 1)) * 100);
    return { countdownLabel: 'Voting closes in', status: 'Active', votingProgress: Math.min(Math.max(progress, 0), 100) };
  }

  return { countdownLabel: 'Voting closed', status: titleCase(election.status || 'completed'), votingProgress: 100 };
}

function isWithinPeriod(startsAt, endsAt, now = new Date()) {
  if (!startsAt || !endsAt) {
    return false;
  }

  return new Date(startsAt) <= now && new Date(endsAt) >= now;
}

function getCampaignWindow(election, now = new Date()) {
  const startsAt = election?.campaign_starts_at || null;
  const endsAt = election?.campaign_ends_at || null;

  if (!startsAt || !endsAt) {
    return {
      endsAt,
      isOpen: false,
      message: 'Campaign editing is unavailable because no campaign period is configured for this election.',
      startsAt,
      status: 'not_configured',
    };
  }

  if (new Date(startsAt) > now) {
    return {
      endsAt,
      isOpen: false,
      message: `Campaign editing opens ${new Date(startsAt).toLocaleString()}.`,
      startsAt,
      status: 'scheduled',
    };
  }

  if (new Date(endsAt) < now) {
    return {
      endsAt,
      isOpen: false,
      message: `Campaign editing closed ${new Date(endsAt).toLocaleString()}.`,
      startsAt,
      status: 'closed',
    };
  }

  if (isWithinPeriod(startsAt, endsAt, now)) {
    return {
      endsAt,
      isOpen: true,
      message: `Campaign editing is open until ${new Date(endsAt).toLocaleString()}.`,
      startsAt,
      status: 'open',
    };
  }

  return {
    endsAt,
    isOpen: false,
    message: 'Campaign editing is unavailable for this election.',
    startsAt,
    status: 'unavailable',
  };
}

function getCountdownTarget(election) {
  const now = Date.now();
  const starts = election?.voting_starts_at ? new Date(election.voting_starts_at).getTime() : null;
  const ends = election?.voting_ends_at ? new Date(election.voting_ends_at).getTime() : null;

  if (starts && now < starts) {
    return election.voting_starts_at;
  }

  if (ends && now < ends) {
    return election.voting_ends_at;
  }

  return election?.voting_ends_at || new Date().toISOString();
}

function formatVotingWindow(election) {
  if (!election?.voting_starts_at || !election?.voting_ends_at) {
    return 'Voting window has not been scheduled.';
  }

  return `${new Date(election.voting_starts_at).toLocaleString()} - ${new Date(election.voting_ends_at).toLocaleString()}`;
}

function buildProfile({ candidate, election, position, profile, supabase, verification }) {
  const links = getCampaignLinks(candidate, profile);
  const name = candidate?.display_name || fullName(profile);
  const completion = completionPercentage(candidate, profile, verification);

  return {
    approvalNote: candidate?.approved_at
      ? `Approved by the Electoral Committee on ${new Date(candidate.approved_at).toLocaleDateString()}.`
      : `Current application status is ${titleCase(candidate?.status || 'unavailable')}.`,
    bio: candidate?.bio || '',
    campaignCompletion: completion,
    campaignLinks: links,
    candidateId: candidate?.id,
    department: verification?.department || profile?.metadata?.department || 'Department unavailable',
    displayName: name,
    electionDate: getCountdownTarget(election),
    electionId: election?.id || candidate?.election_id,
    electionTitle: election?.title || 'Election unavailable',
    email: links.email,
    faculty: verification?.faculty || '',
    fullName: name,
    imagePath: candidate?.image_path || '',
    imageUrl: getImageUrl(supabase, candidate?.image_path, profile),
    initials: initials(name),
    instagram: links.instagram,
    level: verification?.level || profile?.metadata?.level || 'Level unavailable',
    linkedin: links.linkedin,
    manifesto: candidate?.manifesto || '',
    matricNumber: verification?.student_number || '',
    phone: links.phone,
    position: position?.title || 'Position unavailable',
    positionId: position?.id || candidate?.position_id,
    profileCompletion: completion,
    slogan: candidate?.slogan || '',
    status: candidate?.status || 'unavailable',
    userId: candidate?.user_id || profile?.id,
    visibility: candidate?.status === 'approved' ? 'Public candidate profile' : 'Hidden until approved',
    votingWindow: formatVotingWindow(election),
    website: links.website,
  };
}

function buildChecklist(candidate, profile, verification) {
  const links = getCampaignLinks(candidate, profile);

  return [
    { id: 'profile-image', label: 'Profile image published', complete: Boolean(candidate?.image_path || profile?.avatar_path), helper: 'Candidate portrait available' },
    { id: 'banner', label: 'Campaign banner configured', complete: Boolean(links.bannerImage), helper: 'Optional wide campaign visual' },
    { id: 'slogan', label: 'Slogan completed', complete: Boolean(candidate?.slogan), helper: 'Short public campaign message' },
    { id: 'bio', label: 'Candidate bio completed', complete: Boolean(candidate?.bio), helper: 'Public preview ready' },
    { id: 'manifesto', label: 'Manifesto completed', complete: Boolean(candidate?.manifesto), helper: 'Voter-facing campaign statement' },
    { id: 'socials', label: 'Campaign links added', complete: Boolean(links.website || links.instagram || links.linkedin), helper: 'Public links are optional' },
    { id: 'verification', label: 'Student verification available', complete: Boolean(verification?.status === 'verified'), helper: 'Eligibility source linked' },
  ];
}

function splitManifesto(manifesto = '') {
  const sentences = manifesto
    .split(/[.!?]/)
    .map((part) => part.trim())
    .filter(Boolean);
  const chunks = sentences.length ? sentences.slice(0, 3) : ['No manifesto has been published yet'];

  return chunks.map((body, index) => ({
    body,
    title: ['Campaign Focus', 'Student Impact', 'Representation Plan'][index] || `Manifesto Point ${index + 1}`,
  }));
}

function buildStats({ candidate, profileCompletion, resultTotal, unreadMessages }) {
  return [
    {
      helper: candidate?.status === 'approved' ? 'Cleared for the ballot' : titleCase(candidate?.status || 'Unavailable'),
      iconName: 'BadgeCheck',
      id: 'approval',
      label: 'Approval Status',
      suffix: '%',
      tone: candidate?.status === 'approved' ? 'emerald' : 'amber',
      value: candidate?.status === 'approved' ? 100 : 0,
    },
    {
      helper: 'Profile and campaign readiness',
      iconName: 'Sparkles',
      id: 'campaign',
      label: 'Campaign Complete',
      suffix: '%',
      tone: 'blue',
      value: profileCompletion,
    },
    {
      helper: resultTotal?.published ? 'Published result total' : 'Hidden until results publish',
      iconName: 'Vote',
      id: 'votes',
      label: 'Votes Received',
      tone: 'cyan',
      value: resultTotal?.votes || 0,
    },
    {
      helper: 'Derived candidate notices',
      iconName: 'MessageSquare',
      id: 'messages',
      label: 'Unread Notices',
      tone: 'amber',
      value: unreadMessages,
    },
  ];
}

function buildElectionOverview({ candidate, election, position, positionCandidates, verification }) {
  const state = getElectionState(election);

  return {
    candidates: positionCandidates.length,
    countdownLabel: state.countdownLabel,
    eligibleVoters: 0,
    milestones: [
      { iconName: 'CheckCircle2', label: 'Application', value: candidate ? 'Complete' : 'Missing' },
      { iconName: 'ShieldCheck', label: 'Admin Review', value: titleCase(candidate?.status || 'Unavailable') },
      { iconName: 'Flag', label: 'Verification', value: titleCase(verification?.status || 'Unavailable') },
      { iconName: 'Vote', label: 'Voting', value: state.status },
    ],
    position: position?.title || 'Position unavailable',
    status: state.status,
    title: election?.title || 'Election unavailable',
    votingProgress: state.votingProgress,
  };
}

function buildMessages({ auditLogs, candidate, election, profileCompletion, resultSnapshot }) {
  const notices = compact([
    candidate && {
      category: 'Candidate Notification',
      id: `candidate-status-${candidate.id}`,
      message:
        candidate.status === 'approved'
          ? 'Your candidate profile has been approved and is available for the candidate workspace.'
          : `Your candidate application is currently ${titleCase(candidate.status)}.`,
      preview:
        candidate.status === 'approved'
          ? 'Your candidate profile has been approved and is available for the candidate workspace.'
          : `Your candidate application is currently ${titleCase(candidate.status)}.`,
      sender: 'Candidate Portal',
      time: candidate.approved_at || candidate.submitted_at || candidate.updated_at || candidate.created_at,
      title: candidate.status === 'approved' ? 'Candidate approval active' : 'Candidate status update',
      type: 'Candidate Notification',
      unread: candidate.status !== 'approved',
    },
    election && {
      category: 'Election Notice',
      id: `election-status-${election.id}`,
      message: `${election.title} is ${titleCase(election.status)}. Voting window: ${formatVotingWindow(election)}`,
      preview: `${election.title} is ${titleCase(election.status)}. Voting window: ${formatVotingWindow(election)}`,
      sender: 'Electoral Committee',
      time: election.updated_at || election.created_at,
      title: 'Election status update',
      type: 'Election Notice',
      unread: election.status === 'active',
    },
    profileCompletion < 100 && {
      category: 'Candidate Notification',
      id: 'profile-incomplete',
      message: `Your public profile is ${profileCompletion}% complete. Add missing campaign details for a stronger public profile.`,
      preview: `Your public profile is ${profileCompletion}% complete. Add missing campaign details for a stronger public profile.`,
      sender: 'Candidate Portal',
      time: new Date().toISOString(),
      title: 'Profile needs attention',
      type: 'Candidate Notification',
      unread: true,
    },
    resultSnapshot?.is_published && {
      category: 'Election Notice',
      id: `result-published-${resultSnapshot.id}`,
      message: 'Official results have been published for your election.',
      preview: 'Official results have been published for your election.',
      sender: 'Results Office',
      time: resultSnapshot.published_at || resultSnapshot.generated_at,
      title: 'Result published',
      type: 'Election Notice',
      unread: true,
    },
    ...auditLogs.map((log) => ({
      category: 'Admin Communication',
      id: `audit-${log.id}`,
      message: `${titleCase(log.action)} was recorded for ${titleCase(log.entity_type)}.`,
      preview: `${titleCase(log.action)} was recorded for ${titleCase(log.entity_type)}.`,
      sender: 'Audit Trail',
      time: log.created_at,
      title: titleCase(log.action),
      type: 'Admin Communication',
      unread: false,
    })),
  ]);

  return notices.sort((a, b) => new Date(b.time || 0) - new Date(a.time || 0));
}

function buildRecentActivity(messages) {
  return messages.slice(0, 5).map((message) => ({
    description: message.preview || message.message,
    iconName: message.type === 'Election Notice' ? 'Megaphone' : message.type === 'Admin Communication' ? 'ShieldCheck' : 'Bell',
    id: message.id,
    time: message.time ? new Date(message.time).toLocaleString() : 'Now',
    title: message.title,
  }));
}

function buildResultAnalytics({ candidate, positionCandidates, profileCompletion = 0, resultSnapshot, resultTotals }) {
  const published = Boolean(resultSnapshot?.is_published);
  const totalsByCandidate = new Map(resultTotals.map((total) => [total.candidate_id, total]));
  const ownTotal = totalsByCandidate.get(candidate?.id);
  const ranking = positionCandidates
    .map((item) => {
      const total = totalsByCandidate.get(item.id);
      return {
        id: item.id,
        name: item.id === candidate?.id ? item.display_name || 'You' : item.display_name || 'Candidate',
        rank: total?.rank || 0,
        score: safeNumber(total?.vote_percentage || total?.total_votes),
        votes: safeNumber(total?.total_votes),
      };
    })
    .sort((a, b) => (a.rank || 999) - (b.rank || 999) || b.votes - a.votes);
  const turnoutTotal = safeNumber(resultSnapshot?.total_votes);
  const eligible = safeNumber(resultSnapshot?.statistics?.eligible_voters || resultSnapshot?.statistics?.total_voters);

  return {
    locked: !published,
    published,
    summary: [
      { helper: published ? 'Published vote count' : 'Hidden until publication', iconName: 'Vote', id: 'votes', label: 'Votes Received', value: published ? safeNumber(ownTotal?.total_votes) : 0 },
      { helper: published ? `Among ${positionCandidates.length} candidates` : 'Hidden until publication', iconName: 'Award', id: 'rank', label: 'Current Ranking', prefix: '#', value: published ? safeNumber(ownTotal?.rank) : 0 },
      { helper: published ? 'Share of position votes' : 'Hidden until publication', iconName: 'Target', id: 'percentage', label: 'Vote Percentage', suffix: '%', value: published ? Math.round(safeNumber(ownTotal?.vote_percentage)) : 0 },
      { helper: 'Profile readiness score', iconName: 'Sparkles', id: 'completion', label: 'Campaign Completion', suffix: '%', value: profileCompletion },
    ],
    charts: {
      departmentInterest: [{ name: 'Published Votes', value: published ? safeNumber(ownTotal?.total_votes) : 0 }],
      engagement: [{ day: 'Profile', manifestoReads: candidate?.manifesto ? 1 : 0, views: candidate?.bio ? 1 : 0 }],
      participation: eligible
        ? [
            { name: 'Remaining', value: Math.max(eligible - turnoutTotal, 0) },
            { name: 'Voted', value: turnoutTotal },
          ]
        : [
            { name: published ? 'Published Votes' : 'Locked', value: published ? turnoutTotal : 100 },
            { name: 'Voted', value: 0 },
          ],
      ranking,
      voteTrend: [{ label: published ? 'Published' : 'Locked', votes: published ? safeNumber(ownTotal?.total_votes) : 0 }],
    },
    ownTotal,
    turnout: {
      eligible,
      totalVotes: turnoutTotal,
      turnoutPercentage: eligible ? Math.round((turnoutTotal / eligible) * 100) : 0,
    },
  };
}

function getSettings(candidate = {}, profile = {}) {
  const candidateMetadata = candidate.metadata && typeof candidate.metadata === 'object' ? candidate.metadata : {};
  const profileMetadata = profile.metadata && typeof profile.metadata === 'object' ? profile.metadata : {};

  return {
    ...defaultPreferences,
    ...(profileMetadata.candidatePreferences || {}),
    ...(candidateMetadata.candidatePreferences || {}),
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
    throw new Error('Please sign in before opening the candidate workspace.');
  }

  if (expectedUserId && expectedUserId !== user.id) {
    throw new Error('Authenticated user changed before the candidate request completed.');
  }

  return user;
}

async function getCandidateContext(supabase, expectedUserId) {
  const user = await getAuthenticatedUser(supabase, expectedUserId);
  const [profileResponse, verificationResponse, rolesResponse, candidatesResponse] = await Promise.all([
    supabase
      .from('profiles')
      .select('id,email,first_name,last_name,phone,avatar_path,metadata,primary_role,verification_status,is_active')
      .eq('id', user.id)
      .maybeSingle(),
    supabase
      .from('student_verifications')
      .select('id,user_id,student_number,faculty,department,level,academic_session,status')
      .eq('user_id', user.id)
      .maybeSingle(),
    supabase.from('user_roles').select('role,is_active').eq('user_id', user.id),
    supabase
      .from('candidates')
      .select('id,election_id,position_id,user_id,display_name,slogan,bio,manifesto,image_path,campaign_links,status,submitted_at,approved_at,approved_by,rejection_reason,metadata,created_at,updated_at')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false }),
  ]);
  const profile = assertNoError(profileResponse, 'Candidate dashboard profile query');
  const verification = assertNoError(verificationResponse, 'Candidate dashboard verification query');
  const roles = assertNoError(rolesResponse, 'Candidate dashboard roles query') || [];
  const candidates = assertNoError(candidatesResponse, 'Candidate dashboard candidates query') || [];
  const candidate =
    candidates.find((item) => item.status === 'approved') ||
    candidates.find((item) => ['submitted', 'under_review'].includes(item.status)) ||
    candidates[0] ||
    null;

  if (!candidate) {
    return {
      access: {
        blocked: true,
        candidateStatus: 'unavailable',
        message: 'Apply and receive approval before using the candidate workspace.',
        title: 'Candidate access unavailable',
      },
      candidate: null,
      profile,
      roles,
      user,
      verification,
    };
  }

  const [electionResponse, positionResponse, positionCandidatesResponse, resultSnapshotsResponse, auditResponse] = await Promise.all([
    supabase
      .from('elections')
      .select('id,title,academic_session,status,campaign_starts_at,campaign_ends_at,voting_starts_at,voting_ends_at,results_published_at,created_at,updated_at')
      .eq('id', candidate.election_id)
      .maybeSingle(),
    supabase
      .from('positions')
      .select('id,election_id,title,description,seats_count,is_active')
      .eq('id', candidate.position_id)
      .maybeSingle(),
    supabase
      .from('candidates')
      .select('id,election_id,position_id,display_name,status')
      .eq('position_id', candidate.position_id)
      .eq('status', 'approved'),
    supabase
      .from('result_snapshots')
      .select('id,election_id,generated_at,is_published,published_at,total_votes,statistics')
      .eq('election_id', candidate.election_id)
      .eq('is_published', true)
      .order('published_at', { ascending: false, nullsFirst: false })
      .limit(1),
    supabase
      .from('audit_logs')
      .select('id,actor_id,action,entity_type,entity_id,election_id,metadata,created_at')
      .or(`actor_id.eq.${user.id},entity_id.eq.${candidate.id}`)
      .order('created_at', { ascending: false })
      .limit(8),
  ]);
  const election = assertNoError(electionResponse, 'Candidate dashboard election query');
  const position = assertNoError(positionResponse, 'Candidate dashboard position query');
  const positionCandidates = assertNoError(positionCandidatesResponse, 'Candidate dashboard position candidates query') || [];
  const resultSnapshots = assertNoError(resultSnapshotsResponse, 'Candidate dashboard published results query') || [];
  const auditLogs = assertOptionalNoError(auditResponse, 'Candidate dashboard audit activity query') || [];
  const resultSnapshot = resultSnapshots[0] || null;
  const resultTotals = resultSnapshot
    ? assertNoError(
        await supabase
          .from('result_candidate_totals')
          .select('id,snapshot_id,election_id,position_id,candidate_id,total_votes,rank,vote_percentage')
          .eq('snapshot_id', resultSnapshot.id)
          .eq('position_id', candidate.position_id),
        'Candidate dashboard published result totals query',
      ) || []
    : [];
	  const builtProfile = buildProfile({ candidate, election, position, profile, supabase, verification });
	  const campaignWindow = getCampaignWindow(election);
  const messages = buildMessages({
    auditLogs,
    candidate,
    election,
    profileCompletion: builtProfile.profileCompletion,
    resultSnapshot,
  });
  const analytics = buildResultAnalytics({
    candidate,
    positionCandidates,
    profileCompletion: builtProfile.profileCompletion,
    resultSnapshot,
    resultTotals,
  });

  return {
	    access: {
      blocked: candidate.status !== 'approved',
      candidateStatus: candidate.status,
      message:
        candidate.status === 'rejected'
          ? candidate.rejection_reason || 'Your candidate application was rejected.'
          : candidate.status === 'withdrawn'
            ? 'Your candidate application has been withdrawn.'
            : 'Your candidate application must be approved before this workspace is fully available.',
      title: candidate.status === 'approved' ? 'Candidate workspace ready' : 'Candidate access unavailable',
	    },
	    analytics,
	    auditLogs,
	    campaignWindow,
	    campaignChecklist: buildChecklist(candidate, profile, verification),
    candidate,
    election,
    electionOverview: buildElectionOverview({ candidate, election, position, positionCandidates, verification }),
    messages,
    position,
    positionCandidates,
    profile: builtProfile,
    profileRow: profile,
    recentActivity: buildRecentActivity(messages),
    resultSnapshot,
    resultTotals,
    roles,
    settings: getSettings(candidate, profile),
    stats: buildStats({
      candidate,
      profileCompletion: builtProfile.profileCompletion,
      resultTotal: {
        published: analytics.published,
        votes: safeNumber(analytics.ownTotal?.total_votes),
      },
      unreadMessages: messages.filter((message) => message.unread).length,
    }),
    user,
    verification,
  };
}

export const candidateDashboardService = {
  async getCandidateDashboard(options = {}) {
    const supabase = requireSupabaseClient();
    return getCandidateContext(supabase, options.expectedUserId);
  },

  async getCandidateProfile(options = {}) {
    const supabase = requireSupabaseClient();
    return getCandidateContext(supabase, options.expectedUserId);
  },

  async getCandidateAnalytics(options = {}) {
    const supabase = requireSupabaseClient();
    return getCandidateContext(supabase, options.expectedUserId);
  },

  async getCandidateMessages(options = {}) {
    const supabase = requireSupabaseClient();
    return getCandidateContext(supabase, options.expectedUserId);
  },

  async getCandidateSettings(options = {}) {
    const supabase = requireSupabaseClient();
    return getCandidateContext(supabase, options.expectedUserId);
  },

	  async updateCandidateProfile(payload, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    const context = await getCandidateContext(supabase, expectedUserId);

    if (!context.candidate?.id) {
      throw new Error('No candidate profile is available to update.');
    }

	    if (!['approved', 'submitted', 'under_review', 'draft', 'rejected'].includes(context.candidate.status)) {
	      throw new Error('This candidate profile cannot be updated in its current state.');
	    }

	    const campaignWindow = getCampaignWindow(context.election);

	    if (!campaignWindow.isOpen) {
	      throw new Error(campaignWindow.message);
	    }

    const currentLinks = getCampaignLinks(context.candidate, context.profileRow);
    const nextLinks = {
      ...currentLinks,
      bannerImage: payload.bannerImage || currentLinks.bannerImage || '',
      email: payload.email || currentLinks.email || '',
      instagram: payload.instagram || '',
      linkedin: payload.linkedin || '',
      phone: payload.phone || '',
      website: payload.website || '',
    };

    const updated = assertNoError(
      await supabase
        .from('candidates')
        .update({
          bio: payload.bio || '',
          campaign_links: nextLinks,
          display_name: payload.displayName || payload.display_name || context.candidate.display_name,
          image_path: payload.imagePath || payload.image_path || '',
          manifesto: payload.manifesto || '',
          slogan: payload.slogan || '',
        })
        .eq('id', context.candidate.id)
        .eq('user_id', context.user.id)
        .select('id')
        .single(),
      'Candidate profile update',
    );

    return updated;
  },

  async updateCandidateSettings(preferences, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    const context = await getCandidateContext(supabase, expectedUserId);

    if (!context.candidate?.id) {
      throw new Error('No candidate profile is available for settings.');
    }

    const metadata = context.candidate.metadata && typeof context.candidate.metadata === 'object' ? context.candidate.metadata : {};
    const nextPreferences = {
      ...defaultPreferences,
      ...metadata.candidatePreferences,
      ...preferences,
    };

    return assertNoError(
      await supabase
        .from('candidates')
        .update({
          metadata: {
            ...metadata,
            candidatePreferences: nextPreferences,
          },
        })
        .eq('id', context.candidate.id)
        .eq('user_id', context.user.id)
        .select('id,metadata')
        .single(),
      'Candidate settings update',
    );
  },
};
