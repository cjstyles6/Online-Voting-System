import { requireSupabaseClient } from '@/lib/supabaseClient.js';

const candidateImageBucket = 'candidate-images';
const visibleApplicationElectionStatuses = ['scheduled', 'active'];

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

function titleCaseStatus(status = '') {
  return status
    .split('_')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ') || 'Pending';
}

function isElectionActive(election, now = new Date()) {
  if (!election || election.status !== 'active') {
    return false;
  }

  return new Date(election.voting_starts_at) <= now && new Date(election.voting_ends_at) >= now;
}

function isWithinPeriod(startsAt, endsAt, now = new Date()) {
  if (!startsAt || !endsAt) {
    return false;
  }

  return new Date(startsAt) <= now && new Date(endsAt) >= now;
}

function isNominationOpen(election, now = new Date()) {
  return (
    visibleApplicationElectionStatuses.includes(election?.status) &&
    isWithinPeriod(election.nomination_starts_at, election.nomination_ends_at, now)
  );
}

function fullNameFromProfile(profile, fallback = 'Candidate') {
  const fullName = [profile?.first_name, profile?.last_name].filter(Boolean).join(' ').trim();
  return fullName || profile?.email?.split('@')[0] || fallback;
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

function normalizeCampaignLinks(candidate, profile) {
  const campaignLinks =
    candidate.campaign_links && typeof candidate.campaign_links === 'object'
      ? candidate.campaign_links
      : {};

  return {
    email: campaignLinks.email || profile?.email || '',
    instagram: campaignLinks.instagram || '',
    twitter: campaignLinks.twitter || '',
    website: campaignLinks.website || '',
  };
}

function manifestoPromises(manifesto = '') {
  const sentences = manifesto
    .split(/[.\n]/)
    .map((item) => item.trim())
    .filter((item) => item.length > 18)
    .slice(0, 4);

  return sentences.length ? sentences : ['Campaign promises will be published as the candidate updates this profile.'];
}

function getManifestoPreview(manifesto = '') {
  return manifesto.replace(/\s+/g, ' ').trim().slice(0, 160);
}

function getProfileCompletion(candidate, verification) {
  const checks = [
    candidate.display_name,
    candidate.slogan,
    candidate.bio,
    candidate.manifesto,
    candidate.image_path,
    verification?.department,
    verification?.level,
  ];
  const completed = checks.filter(Boolean).length;

  return Math.round((completed / checks.length) * 100);
}

function isMissingStorageBucket(error) {
  const message = error?.message?.toLowerCase() || '';
  const status = String(error?.statusCode || error?.status || '');

  return status === '404' || message.includes('bucket') || message.includes('not found');
}

async function uploadCandidateImage(supabase, file, userId) {
  if (!file) {
    return null;
  }

  const extension = file.name?.split('.').pop()?.toLowerCase() || 'jpg';
  const filePath = `${userId}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from(candidateImageBucket).upload(filePath, file, {
    contentType: file.type || 'image/jpeg',
    upsert: false,
  });

  if (error) {
    if (isMissingStorageBucket(error)) {
      return null;
    }

    throw error;
  }

  return filePath;
}

function mapCandidate(candidate, { index = 0, supabase, verificationsByUserId = new Map() } = {}) {
  const profile = candidate.profiles;
  const verification = verificationsByUserId.get(candidate.user_id);
  const publicProfile =
    candidate.campaign_links && typeof candidate.campaign_links === 'object'
      ? candidate.campaign_links
      : {};
  const fullName = candidate.display_name || fullNameFromProfile(profile);
  const department = publicProfile.department || verification?.department || profile?.metadata?.department || 'Department pending';
  const level = publicProfile.level || verification?.level || profile?.metadata?.level || 'Level pending';
	  const manifesto = candidate.manifesto || 'Manifesto will be published after the candidate completes their campaign profile.';
	  const election = candidate.elections;
	
	  return {
	    bio: candidate.bio || 'Candidate biography will be published soon.',
	    campaignLinks: normalizeCampaignLinks(candidate, profile),
	    department,
	    displayName: fullName,
	    electionId: candidate.election_id,
	    electionStatus: election?.status || '',
	    electionTitle: election?.title || 'Published election',
	    fullName,
	    id: candidate.id,
	    imagePath: candidate.image_path,
	    imageUrl: getCandidateImageUrl(supabase, candidate.image_path),
	    initials: getInitials(fullName),
	    isElectionActive: isElectionActive(election),
	    level,
	    manifesto,
	    manifestoPreview: getManifestoPreview(manifesto),
	    position: candidate.positions?.title || 'Candidate',
	    positionId: candidate.position_id,
	    profileCompletion: getProfileCompletion(candidate, verification),
	    promises: manifestoPromises(manifesto),
	    slogan: candidate.slogan || 'Committed to accountable student representation.',
	    status: candidate.status,
    statusLabel: titleCaseStatus(candidate.status),
    studentNumber: verification?.student_number || '',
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
    throw new Error('Please sign in before continuing.');
  }

  if (expectedUserId && expectedUserId !== user.id) {
    throw new Error('Authenticated user changed before this request completed.');
  }

  return user;
}

async function getVerificationsForUsers(supabase, userIds) {
  const uniqueUserIds = [...new Set(userIds.filter(Boolean))];

  if (!uniqueUserIds.length) {
    return new Map();
  }

  const rows = assertNoError(
    await supabase
      .from('student_verifications')
      .select('user_id,student_number,faculty,department,level,status')
      .in('user_id', uniqueUserIds),
    'Candidate verification query',
  ) || [];

  return new Map(rows.map((row) => [row.user_id, row]));
}

async function getOwnVerification(supabase, userId) {
  return assertNoError(
    await supabase
      .from('student_verifications')
      .select('user_id,student_number,faculty,department,level,status')
      .eq('user_id', userId)
      .maybeSingle(),
    'Student verification query',
  );
}

function duplicateApplicationError(error) {
  return error?.code === '23505' || /duplicate|unique/i.test(error?.message || '');
}

export const candidateService = {
  async getCandidates({ expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    await getAuthenticatedUser(supabase, expectedUserId);

    const candidates = assertNoError(
      await supabase
        .from('candidates')
        .select(`
          id,
          election_id,
          position_id,
          user_id,
          display_name,
          slogan,
          bio,
          manifesto,
          image_path,
          campaign_links,
          status,
          submitted_at,
          approved_at,
          elections(id,title,academic_session,status),
          positions(id,title,description),
          profiles!candidates_user_id_fkey(id,email,first_name,last_name,avatar_path,metadata)
        `)
        .eq('status', 'approved')
        .order('approved_at', { ascending: false, nullsFirst: false }),
      'Approved candidates query',
    ) || [];

    const verificationsByUserId = await getVerificationsForUsers(
      supabase,
      candidates.map((candidate) => candidate.user_id),
    );

    const mappedCandidates = candidates.map((candidate, index) =>
      mapCandidate(candidate, { index, supabase, verificationsByUserId }),
    );

    return {
      candidates: mappedCandidates,
	      filters: {
	        departments: [...new Set(mappedCandidates.map((candidate) => candidate.department).filter(Boolean))].sort(),
	        elections: [...new Set(mappedCandidates.map((candidate) => candidate.electionTitle).filter(Boolean))].sort(),
        positions: [...new Set(mappedCandidates.map((candidate) => candidate.position).filter(Boolean))].sort(),
      },
    };
  },

  async getCandidateDetails(candidateId, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    await getAuthenticatedUser(supabase, expectedUserId);

    const candidate = assertNoError(
      await supabase
        .from('candidates')
        .select(`
          id,
          election_id,
          position_id,
          user_id,
          display_name,
          slogan,
          bio,
          manifesto,
          image_path,
          campaign_links,
          status,
          submitted_at,
          approved_at,
	          elections(id,title,academic_session,status,voting_starts_at,voting_ends_at),
          positions(id,title,description),
          profiles!candidates_user_id_fkey(id,email,first_name,last_name,avatar_path,metadata)
        `)
        .eq('id', candidateId)
        .eq('status', 'approved')
        .maybeSingle(),
      'Candidate details query',
    );

    if (!candidate) {
      return null;
    }

    const verificationsByUserId = await getVerificationsForUsers(supabase, [candidate.user_id]);
    return mapCandidate(candidate, { supabase, verificationsByUserId });
  },

  async getApplicationOptions({ expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    const user = await getAuthenticatedUser(supabase, expectedUserId);

	    const [profileResponse, verificationResponse, rolesResponse, electionsResponse, applicationsResponse] = await Promise.all([
	      supabase
	        .from('profiles')
	        .select('id,email,first_name,last_name,metadata,verification_status')
	        .eq('id', user.id)
	        .maybeSingle(),
      supabase
        .from('student_verifications')
	        .select('user_id,student_number,faculty,department,level,status')
	        .eq('user_id', user.id)
	        .maybeSingle(),
	      supabase
	        .from('user_roles')
	        .select('role,is_active')
	        .eq('user_id', user.id)
	        .eq('is_active', true),
		      supabase
		        .from('elections')
		        .select('id,title,academic_session,status,nomination_starts_at,nomination_ends_at,voting_starts_at,voting_ends_at,positions(id,title,display_order,is_active)')
	        .in('status', visibleApplicationElectionStatuses)
	        .order('voting_starts_at', { ascending: true }),
      supabase
        .from('candidates')
        .select('id,election_id,position_id,status,submitted_at')
        .eq('user_id', user.id),
    ]);

	    const profile = assertNoError(profileResponse, 'Candidate applicant profile query');
	    const verification = assertNoError(verificationResponse, 'Candidate applicant verification query');
	    const roleRows = assertNoError(rolesResponse, 'Candidate applicant roles query') || [];
	    const elections = assertNoError(electionsResponse, 'Candidate application election options query') || [];
	    const applications = assertNoError(applicationsResponse, 'Candidate application duplicate query') || [];
	    const fullName = fullNameFromProfile(profile, user.email?.split('@')[0] || 'Student');
	    const roles = roleRows.map((row) => row.role);

	    const mappedApplications = applications.map((application) => ({
	      electionId: application.election_id,
	      id: application.id,
	      positionId: application.position_id,
	      status: application.status,
	      statusLabel: titleCaseStatus(application.status),
	      submittedAt: application.submitted_at,
	    }));

	    return {
	      applications: mappedApplications,
	      applicationsByElection: Object.fromEntries(mappedApplications.map((application) => [application.electionId, application])),
	      hasApprovedCandidateApplication: mappedApplications.some((application) => application.status === 'approved'),
	      hasCandidateAccess: roles.includes('candidate'),
		      elections: elections.filter((election) => isNominationOpen(election)).map((election) => ({
	        academicSession: election.academic_session,
	        id: election.id,
	        label: `${election.title}${election.academic_session ? ` - ${election.academic_session}` : ''}`,
	        nominationEndsAt: election.nomination_ends_at,
	        nominationStartsAt: election.nomination_starts_at,
        positions: [...(election.positions || [])]
          .filter((position) => position.is_active)
          .sort((a, b) => (a.display_order || 0) - (b.display_order || 0))
          .map((position) => ({ id: position.id, label: position.title })),
        status: election.status,
        title: election.title,
      })),
      isVerified: verification?.status === 'verified',
      profile: {
        department: verification?.department || profile?.metadata?.department || '',
        email: profile?.email || user.email || '',
        fullName,
        level: verification?.level || profile?.metadata?.level || '',
      },
      verification,
    };
  },

	  async submitApplication(payload, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    const user = await getAuthenticatedUser(supabase, expectedUserId);
    const verification = await getOwnVerification(supabase, user.id);

    if (verification?.status !== 'verified') {
      throw new Error('Only verified students can apply as candidates.');
    }

    const existingApplication = assertNoError(
      await supabase
        .from('candidates')
        .select('id,status')
        .eq('user_id', user.id)
        .eq('election_id', payload.electionId)
        .maybeSingle(),
      'Existing candidate application query',
    );

    if (existingApplication) {
      throw new Error(`You already have a candidate application for this election (${titleCaseStatus(existingApplication.status)}).`);
    }

    const election = assertNoError(
      await supabase
        .from('elections')
        .select('id,status,nomination_starts_at,nomination_ends_at')
        .eq('id', payload.electionId)
        .maybeSingle(),
      'Candidate application election validation query',
    );

    if (!isNominationOpen(election)) {
      throw new Error('Candidate nominations are not open for this election.');
    }

    const position = assertNoError(
      await supabase
        .from('positions')
        .select('id,election_id,title,is_active')
        .eq('id', payload.positionId)
        .eq('election_id', payload.electionId)
        .eq('is_active', true)
        .maybeSingle(),
      'Candidate application position validation query',
    );

    if (!position) {
      throw new Error('The selected position is not available for this election.');
    }

	    const imagePath = await uploadCandidateImage(supabase, payload.imageFile, user.id);
	    const campaignLinks = {
	      department: payload.department || verification.department || '',
      instagram: payload.instagram || '',
      level: payload.level || verification.level || '',
      twitter: payload.twitter || '',
      website: payload.website || '',
    };

    try {
      const createdCandidate = assertNoError(
        await supabase
          .from('candidates')
          .insert({
            bio: payload.bio,
	            campaign_links: campaignLinks,
	            display_name: payload.fullName,
	            election_id: payload.electionId,
	            image_path: imagePath,
	            manifesto: payload.manifesto,
            position_id: payload.positionId,
            slogan: payload.slogan,
            status: 'submitted',
            submitted_at: new Date().toISOString(),
            user_id: user.id,
          })
          .select('id,election_id,position_id,status,submitted_at')
          .single(),
        'Candidate application submission',
      );

      return createdCandidate;
    } catch (error) {
      if (duplicateApplicationError(error)) {
        throw new Error('You have already applied for this election.');
      }

      throw error;
    }
  },
};
