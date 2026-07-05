import { requireSupabaseClient } from '@/lib/supabaseClient.js';

const candidateImageBucket = 'candidate-images';
const candidateStatuses = ['draft', 'submitted', 'under_review', 'approved', 'rejected', 'withdrawn'];
const statusLabels = {
  approved: 'Approved',
  draft: 'Draft',
  rejected: 'Rejected',
  submitted: 'Submitted',
  under_review: 'Under Review',
  withdrawn: 'Withdrawn',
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

function titleCaseStatus(status = 'draft') {
  return statusLabels[status] || statusLabels.draft;
}

function normalizeStatus(status = 'draft') {
  const normalized = String(status).trim().toLowerCase().replace(/\s+/g, '_');
  return candidateStatuses.includes(normalized) ? normalized : 'draft';
}

function normalizeFilter(value) {
  if (!value || value === 'All') {
    return 'all';
  }

  return String(value).trim();
}

function fullNameFromProfile(profile, fallback = 'Candidate') {
  const fullName = [profile?.first_name, profile?.last_name].filter(Boolean).join(' ').trim();
  return fullName || profile?.email?.split('@')[0] || fallback;
}

function getCandidateImageUrl(supabase, imagePath, profile) {
  const path = imagePath || profile?.avatar_path;

  if (!path) {
    return '/voting-image.jpg';
  }

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  const { data } = supabase.storage.from(candidateImageBucket).getPublicUrl(path);
  return data?.publicUrl || '/voting-image.jpg';
}

function normalizeCampaignLinks(candidate, profile) {
  const links = candidate.campaign_links && typeof candidate.campaign_links === 'object' ? candidate.campaign_links : {};

  return {
    email: links.email || profile?.email || '',
    instagram: links.instagram || '',
    website: links.website || '',
    x: links.x || links.twitter || '',
  };
}

function calculateCompleteness(candidate, verification) {
  const fields = [
    candidate.display_name,
    candidate.slogan,
    candidate.bio,
    candidate.manifesto,
    candidate.image_path,
    verification?.student_number,
    verification?.department,
    verification?.level,
  ];

  return Math.round((fields.filter(Boolean).length / fields.length) * 100);
}

function priorityForCandidate(candidate) {
  if (candidate.status === 'submitted') {
    return 'High';
  }

  if (candidate.status === 'under_review') {
    return 'Medium';
  }

  return 'Low';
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

function mapCandidate(candidate, { supabase, verification } = {}) {
  const profile = candidate.profiles || {};
  const campaignLinks = normalizeCampaignLinks(candidate, profile);
  const fullName = candidate.display_name || fullNameFromProfile(profile);
  const department = verification?.department || profile.metadata?.department || 'Department pending';
  const level = verification?.level || profile.metadata?.level || 'Level pending';
  const status = titleCaseStatus(candidate.status);
  const manifesto = candidate.manifesto || 'No manifesto has been submitted yet.';
  const profileCompletion = calculateCompleteness(candidate, verification);

  return {
    activity: compact([
      candidate.submitted_at && 'Application submitted',
      candidate.approved_at && 'Candidate approved',
      candidate.rejection_reason && 'Rejection reason recorded',
    ]),
    approvalHistory: compact([
      candidate.submitted_at && { at: candidate.submitted_at, by: 'Candidate portal', label: 'Application submitted' },
      candidate.status === 'under_review' && { at: candidate.updated_at, by: 'Election Admin', label: 'Marked under review' },
      candidate.approved_at && { at: candidate.approved_at, by: 'Election Admin', label: 'Approved' },
      candidate.rejection_reason && { at: candidate.updated_at, by: 'Election Admin', label: `Rejected: ${candidate.rejection_reason}` },
    ]),
    approvedAt: candidate.approved_at,
    bio: candidate.bio || '',
    campaignImageUrl: getCandidateImageUrl(supabase, candidate.image_path, profile),
    campaignLinks,
    campaignReadiness: profileCompletion,
    department,
    displayName: fullName,
    election: candidate.elections?.title || 'Unassigned election',
    electionId: candidate.election_id,
    electionTitle: candidate.elections?.title || 'Unassigned election',
    email: profile.email || campaignLinks.email || '',
    engagementScore: 0,
    fullName,
    id: candidate.id,
    imagePath: candidate.image_path,
    imageUrl: getCandidateImageUrl(supabase, candidate.image_path, profile),
    initials: getInitials(fullName),
    level,
    manifesto,
    phone: profile.phone || '',
    popularityScore: 0,
    position: candidate.positions?.title || 'Unassigned position',
    positionId: candidate.position_id,
    priority: priorityForCandidate(candidate),
    profile,
    profileCompletion,
    rawStatus: candidate.status,
    rejectionReason: candidate.rejection_reason || '',
    slogan: candidate.slogan || 'No slogan submitted.',
    socials: {
      instagram: campaignLinks.instagram,
      website: campaignLinks.website,
      x: campaignLinks.x,
    },
    status,
    studentNumber: verification?.student_number || '',
    submittedAt: candidate.submitted_at || candidate.created_at,
    updatedAt: candidate.updated_at,
    userId: candidate.user_id,
    verification,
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
    throw new Error('No authenticated Supabase user is available for candidate administration.');
  }

  if (expectedUserId && expectedUserId !== user.id) {
    throw new Error('Authenticated user changed before the candidate request completed.');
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
      .select('id,user_id,student_number,faculty,department,level,academic_session,status,documents,verified_by,verified_at,rejection_reason,created_at,updated_at')
      .in('user_id', uniqueUserIds),
    'Admin candidate verification query',
  ) || [];

  return new Map(rows.map((row) => [row.user_id, row]));
}

function buildFilters(candidates) {
  return {
    departments: [...new Set(candidates.map((candidate) => candidate.department).filter(Boolean))].sort(),
    elections: [...new Set(candidates.map((candidate) => candidate.election).filter(Boolean))].sort(),
    positions: [...new Set(candidates.map((candidate) => candidate.position).filter(Boolean))].sort(),
  };
}

function buildStatistics(candidates) {
  const byElection = candidates.reduce((counts, candidate) => {
    counts[candidate.election] = (counts[candidate.election] || 0) + 1;
    return counts;
  }, {});
  const byPosition = candidates.reduce((counts, candidate) => {
    counts[candidate.position] = (counts[candidate.position] || 0) + 1;
    return counts;
  }, {});

  return {
    approved: candidates.filter((candidate) => candidate.rawStatus === 'approved').length,
    byElection,
    byPosition,
    pending: candidates.filter((candidate) => ['submitted', 'under_review'].includes(candidate.rawStatus)).length,
    rejected: candidates.filter((candidate) => candidate.rawStatus === 'rejected').length,
    total: candidates.length,
  };
}

function applyCandidateFilters(candidates, filters = {}) {
  const normalizedSearch = (filters.search || '').trim().toLowerCase();
  const status = normalizeFilter(filters.status);
  const election = normalizeFilter(filters.election);
  const position = normalizeFilter(filters.position);
  const department = normalizeFilter(filters.department);

  return candidates.filter((candidate) => {
    const matchesSearch =
      !normalizedSearch ||
      candidate.fullName.toLowerCase().includes(normalizedSearch) ||
      candidate.position.toLowerCase().includes(normalizedSearch) ||
      candidate.department.toLowerCase().includes(normalizedSearch) ||
      candidate.manifesto.toLowerCase().includes(normalizedSearch) ||
      candidate.slogan.toLowerCase().includes(normalizedSearch) ||
      candidate.studentNumber.toLowerCase().includes(normalizedSearch);
    const matchesStatus =
      status === 'all'
        ? true
        : status === 'Pending' || status === 'pending'
          ? ['submitted', 'under_review'].includes(candidate.rawStatus)
          : candidate.status === status || candidate.rawStatus === normalizeStatus(status);
    const matchesElection = election === 'all' || candidate.election === election || candidate.electionId === election;
    const matchesPosition = position === 'all' || candidate.position === position || candidate.positionId === position;
    const matchesDepartment = department === 'all' || candidate.department === department;

    return matchesSearch && matchesStatus && matchesElection && matchesPosition && matchesDepartment;
  });
}

async function createAuditLog(supabase, { action, afterData, beforeData, candidateId, electionId, metadata, userId }) {
  const response = await supabase.from('audit_logs').insert({
    actor_id: userId,
    action,
    entity_type: 'candidate',
    entity_id: candidateId,
    election_id: electionId,
    before_data: beforeData || null,
    after_data: afterData || null,
    metadata: metadata || {},
  });

  assertOptionalNoError(response, 'Candidate audit log insert');
}

async function getCandidateByIdRaw(supabase, candidateId) {
  return assertNoError(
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
        approved_by,
        approved_at,
        rejection_reason,
        metadata,
        created_at,
        updated_at,
        elections(id,title,slug,academic_session,status,voting_starts_at,voting_ends_at),
        positions(id,title,slug,description,display_order,seats_count,max_candidates,is_active),
        profiles!candidates_user_id_fkey(id,email,first_name,last_name,phone,avatar_path,primary_role,verification_status,is_active,metadata,created_at,updated_at)
      `)
      .eq('id', candidateId)
      .maybeSingle(),
    'Admin candidate details query',
  );
}

async function mapCandidateWithVerification(supabase, candidate) {
  if (!candidate) {
    return null;
  }

  const verificationsByUserId = await getVerificationsForUsers(supabase, [candidate.user_id]);
  return mapCandidate(candidate, {
    supabase,
    verification: verificationsByUserId.get(candidate.user_id),
  });
}

async function ensureCandidateRole(supabase, candidate, adminId) {
  assertNoError(
    await supabase
      .from('user_roles')
      .upsert(
        {
          assigned_by: adminId,
          is_active: true,
          role: 'candidate',
          revoked_at: null,
          user_id: candidate.user_id,
        },
        { onConflict: 'user_id,role' },
      ),
    'Candidate role upsert',
  );

  if (candidate.profiles?.primary_role === 'student') {
    assertOptionalNoError(
      await supabase.from('profiles').update({ primary_role: 'candidate' }).eq('id', candidate.user_id),
      'Candidate primary role update',
    );
  }
}

async function updateCandidateStatusRow(supabase, candidate, status, { adminId, reason } = {}) {
  const normalizedStatus = normalizeStatus(status);
  const updatePayload = {
    status: normalizedStatus,
    rejection_reason: normalizedStatus === 'rejected' ? reason : null,
  };

  if (normalizedStatus === 'approved') {
    updatePayload.approved_by = adminId;
    updatePayload.approved_at = new Date().toISOString();
  } else {
    updatePayload.approved_by = null;
    updatePayload.approved_at = null;
  }

  return assertNoError(
    await supabase
      .from('candidates')
      .update(updatePayload)
      .eq('id', candidate.id)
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
        approved_by,
        approved_at,
        rejection_reason,
        metadata,
        created_at,
        updated_at,
        elections(id,title,slug,academic_session,status,voting_starts_at,voting_ends_at),
        positions(id,title,slug,description,display_order,seats_count,max_candidates,is_active),
        profiles!candidates_user_id_fkey(id,email,first_name,last_name,phone,avatar_path,primary_role,verification_status,is_active,metadata,created_at,updated_at)
      `)
      .single(),
    'Candidate status update',
  );
}

export const adminCandidateService = {
  candidateStatuses: Object.values(statusLabels),

  async getAdminCandidates({ expectedUserId, filters = {} } = {}) {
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
          approved_by,
          approved_at,
          rejection_reason,
          metadata,
          created_at,
          updated_at,
          elections(id,title,slug,academic_session,status),
          positions(id,title,slug,description),
          profiles!candidates_user_id_fkey(id,email,first_name,last_name,phone,avatar_path,primary_role,verification_status,is_active,metadata)
        `)
        .order('submitted_at', { ascending: false, nullsFirst: false })
        .order('created_at', { ascending: false }),
      'Admin candidates query',
    ) || [];

    const verificationsByUserId = await getVerificationsForUsers(
      supabase,
      candidates.map((candidate) => candidate.user_id),
    );
    const mappedCandidates = candidates.map((candidate) =>
      mapCandidate(candidate, { supabase, verification: verificationsByUserId.get(candidate.user_id) }),
    );

    return {
      candidates: applyCandidateFilters(mappedCandidates, filters),
      filters: buildFilters(mappedCandidates),
      statistics: buildStatistics(mappedCandidates),
    };
  },

  async getAdminCandidateDetails(candidateId, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    await getAuthenticatedUser(supabase, expectedUserId);
    const candidate = await getCandidateByIdRaw(supabase, candidateId);

    if (!candidate) {
      return null;
    }

    const mappedCandidate = await mapCandidateWithVerification(supabase, candidate);
    const auditLogs = assertNoError(
      await supabase
        .from('audit_logs')
        .select('id,actor_id,action,entity_type,entity_id,election_id,before_data,after_data,metadata,created_at')
        .eq('entity_id', candidateId)
        .order('created_at', { ascending: false })
        .limit(8),
      'Admin candidate audit query',
    ) || [];

    return {
      auditActivity: auditLogs.map(mapAuditLog),
      candidate: mappedCandidate,
      election: mappedCandidate
        ? {
            academicSession: candidate.elections?.academic_session,
            id: candidate.elections?.id,
            slug: candidate.elections?.slug,
            status: candidate.elections?.status,
            title: candidate.elections?.title,
            votingEndsAt: candidate.elections?.voting_ends_at,
            votingStartsAt: candidate.elections?.voting_starts_at,
          }
        : null,
      position: candidate.positions || null,
      profile: candidate.profiles || null,
      verification: mappedCandidate?.verification || null,
    };
  },

  async approveCandidate(candidateId, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    const admin = await getAuthenticatedUser(supabase, expectedUserId);
    const currentCandidate = await getCandidateByIdRaw(supabase, candidateId);

    if (!currentCandidate) {
      throw new Error('Candidate not found.');
    }

    const updatedCandidate = await updateCandidateStatusRow(supabase, currentCandidate, 'approved', { adminId: admin.id });
    await ensureCandidateRole(supabase, updatedCandidate, admin.id);
    await createAuditLog(supabase, {
      action: 'candidate.approved',
      afterData: updatedCandidate,
      beforeData: currentCandidate,
      candidateId,
      electionId: updatedCandidate.election_id,
      metadata: { position_id: updatedCandidate.position_id },
      userId: admin.id,
    });

    return mapCandidateWithVerification(supabase, updatedCandidate);
  },

  async rejectCandidate(candidateId, reason, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    const admin = await getAuthenticatedUser(supabase, expectedUserId);
    const currentCandidate = await getCandidateByIdRaw(supabase, candidateId);

    if (!currentCandidate) {
      throw new Error('Candidate not found.');
    }

    const updatedCandidate = await updateCandidateStatusRow(supabase, currentCandidate, 'rejected', { adminId: admin.id, reason });
    await createAuditLog(supabase, {
      action: 'candidate.rejected',
      afterData: updatedCandidate,
      beforeData: currentCandidate,
      candidateId,
      electionId: updatedCandidate.election_id,
      metadata: { position_id: updatedCandidate.position_id, reason },
      userId: admin.id,
    });

    return mapCandidateWithVerification(supabase, updatedCandidate);
  },

  async updateCandidateStatus(candidateId, status, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    const admin = await getAuthenticatedUser(supabase, expectedUserId);
    const currentCandidate = await getCandidateByIdRaw(supabase, candidateId);

    if (!currentCandidate) {
      throw new Error('Candidate not found.');
    }

    const updatedCandidate = await updateCandidateStatusRow(supabase, currentCandidate, status, { adminId: admin.id });
    return mapCandidateWithVerification(supabase, updatedCandidate);
  },
};
