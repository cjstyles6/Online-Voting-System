import { requireSupabaseClient } from '@/lib/supabaseClient.js';

const settingsGroups = {
  branding: {
    description: 'Branding defaults for the voting platform.',
    isPublic: true,
    key: 'admin.branding_settings',
    fields: ['primaryColor', 'universityLogoPlaceholder', 'electionBannerPlaceholder', 'themeMode'],
  },
  election: {
    description: 'Default election lifecycle and publication settings.',
    isPublic: false,
    key: 'admin.election_settings',
    fields: [
      'defaultTimezone',
      'allowMultipleActiveElections',
      'candidateApplicationPeriod',
      'autoCloseElection',
      'autoGenerateResults',
      'requireResultApproval',
      'showTurnoutPercentage',
      'showCandidateVoteCounts',
    ],
  },
  notification: {
    description: 'Admin notification delivery preferences.',
    isPublic: false,
    key: 'admin.notification_settings',
    fields: [
      'electionReminderNotification',
      'candidateApprovalNotification',
      'resultPublicationNotification',
      'emailNotificationPlaceholder',
    ],
  },
  platform: {
    description: 'Institution identity and platform availability settings.',
    isPublic: true,
    key: 'admin.platform_settings',
    fields: ['platformName', 'universityName', 'academicSession', 'supportEmail', 'maintenanceMode'],
  },
  security: {
    description: 'Admin security and audit controls.',
    isPublic: false,
    key: 'admin.security_settings',
    fields: ['sessionTimeout', 'requireStrongPassword', 'enableAuditLogging', 'suspiciousActivityAlerts'],
  },
  voting: {
    description: 'Ballot eligibility and submission rules.',
    isPublic: false,
    key: 'admin.voting_rules',
    fields: ['oneVotePerPosition', 'requireVerifiedStudent', 'allowVoteReview', 'allowVoteChange'],
  },
};

const defaultSettings = {
  academicSession: '',
  allowMultipleActiveElections: false,
  allowVoteChange: false,
  allowVoteReview: true,
  autoCloseElection: true,
  autoGenerateResults: true,
  candidateApplicationPeriod: true,
  candidateApprovalNotification: true,
  defaultTimezone: 'Africa/Lagos',
  electionBannerPlaceholder: '',
  electionReminderNotification: true,
  emailNotificationPlaceholder: '',
  enableAuditLogging: true,
  maintenanceMode: false,
  oneVotePerPosition: true,
  platformName: 'Online Voting System',
  primaryColor: '#0b2d63',
  requireResultApproval: true,
  requireStrongPassword: true,
  requireVerifiedStudent: true,
  resultPublicationNotification: true,
  sessionTimeout: '30',
  showCandidateVoteCounts: true,
  showTurnoutPercentage: true,
  suspiciousActivityAlerts: true,
  supportEmail: '',
  themeMode: 'System',
  universityLogoPlaceholder: '',
  universityName: '',
};

const timezoneOptions = ['Africa/Lagos', 'UTC', 'Europe/London', 'America/New_York'];
const themeModeOptions = ['System', 'Light', 'Dark'];

function assertNoError(response, label) {
  if (response.error) {
    response.error.message = `${label}: ${response.error.message}`;
    throw response.error;
  }

  return response.data;
}

function pickFields(source, fields) {
  return fields.reduce((picked, field) => {
    picked[field] = source[field];
    return picked;
  }, {});
}

function mergeSettings(rows = []) {
  const byKey = new Map(rows.map((row) => [row.key, row]));

  return Object.values(settingsGroups).reduce(
    (settings, group) => ({
      ...settings,
      ...(byKey.get(group.key)?.value || {}),
    }),
    { ...defaultSettings },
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
    throw new Error('Please sign in before managing admin settings.');
  }

  if (expectedUserId && expectedUserId !== user.id) {
    throw new Error('Authenticated user changed before the settings request completed.');
  }

  return user;
}

async function insertAuditLog(supabase, userId, { afterData, beforeData }) {
  await assertNoError(
    await supabase.from('audit_logs').insert({
      action: 'settings.updated',
      actor_id: userId,
      after_data: afterData,
      before_data: beforeData,
      entity_type: 'system_settings',
      metadata: {
        groups: Object.keys(settingsGroups),
        source: 'admin-settings',
      },
    }),
    'Admin settings audit log insert',
  );
}

export const adminSettingsService = {
  defaultSettings,
  themeModeOptions,
  timezoneOptions,

  async getAdminSettings({ expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    await getAuthenticatedUser(supabase, expectedUserId);

    const [systemSettingsResponse, electionSettingsResponse] = await Promise.all([
      supabase
        .from('system_settings')
        .select('key,value,is_public,description,updated_by,created_at,updated_at')
        .in('key', Object.values(settingsGroups).map((group) => group.key)),
      supabase
        .from('election_settings')
        .select('id,election_id,key,value,description,updated_by,updated_at,elections(id,title,status)')
        .order('updated_at', { ascending: false })
        .limit(12),
    ]);
    const systemSettings = assertNoError(systemSettingsResponse, 'Admin settings system settings query') || [];
    const electionSettings = assertNoError(electionSettingsResponse, 'Admin settings election settings query') || [];
    const updaterIds = [...new Set(systemSettings.map((row) => row.updated_by).filter(Boolean))];
    const profiles = updaterIds.length
      ? assertNoError(
          await supabase
            .from('profiles')
            .select('id,email,first_name,last_name')
            .in('id', updaterIds),
          'Admin settings updater profiles query',
        ) || []
      : [];
    const profileById = new Map(profiles.map((profile) => [profile.id, profile]));

    return {
      defaultSettings,
      electionSettings,
      rows: systemSettings.map((row) => {
        const profile = profileById.get(row.updated_by);
        const updatedBy = [profile?.first_name, profile?.last_name].filter(Boolean).join(' ').trim() || profile?.email || null;

        return {
          ...row,
          updatedBy,
        };
      }),
      settings: mergeSettings(systemSettings),
      themeModeOptions,
      timezoneOptions,
    };
  },

  async updateAdminSettings(payload, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    const user = await getAuthenticatedUser(supabase, expectedUserId);
    const currentRows = assertNoError(
      await supabase
        .from('system_settings')
        .select('key,value,is_public,description,updated_by,created_at,updated_at')
        .in('key', Object.values(settingsGroups).map((group) => group.key)),
      'Current admin settings query',
    ) || [];
    const normalizedPayload = {
      ...defaultSettings,
      ...payload,
      sessionTimeout: String(payload.sessionTimeout || defaultSettings.sessionTimeout),
    };
    const rows = Object.values(settingsGroups).map((group) => ({
      description: group.description,
      is_public: group.isPublic,
      key: group.key,
      updated_by: user.id,
      value: pickFields(normalizedPayload, group.fields),
    }));
    const savedRows = assertNoError(
      await supabase
        .from('system_settings')
        .upsert(rows, { onConflict: 'key' })
        .select('key,value,is_public,description,updated_by,created_at,updated_at'),
      'Admin settings upsert',
    ) || [];

    await insertAuditLog(supabase, user.id, {
      afterData: rows.reduce((mapped, row) => ({ ...mapped, [row.key]: row.value }), {}),
      beforeData: currentRows.reduce((mapped, row) => ({ ...mapped, [row.key]: row.value }), {}),
    });

    return {
      rows: savedRows,
      settings: mergeSettings(savedRows),
    };
  },
};
