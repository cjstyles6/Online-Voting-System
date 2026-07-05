import { requireSupabaseClient } from '@/lib/supabaseClient.js';

const defaultPreferences = {
  candidateUpdates: true,
  compactDashboard: false,
  dashboardDisplay: 'standard',
  electionReminders: true,
  emailNotifications: false,
  privateProfile: true,
  profileVisibility: 'verified_contexts',
  reduceMotion: false,
  resultAlerts: true,
  sessionAlerts: true,
  themePreference: 'system',
};

function assertNoError(response, label) {
  if (response.error) {
    response.error.message = `${label}: ${response.error.message}`;
    throw response.error;
  }

  return response.data;
}

function formatDateLabel(value) {
  if (!value) {
    return 'Not recorded';
  }

  return new Intl.DateTimeFormat('en-NG', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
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
    throw new Error('Please sign in before loading settings.');
  }

  if (expectedUserId && expectedUserId !== user.id) {
    throw new Error('Authenticated user changed before the settings request completed.');
  }

  return user;
}

function getPreferences(metadata = {}) {
  return {
    ...defaultPreferences,
    ...(metadata.studentPreferences || metadata.preferences || {}),
  };
}

export const settingsService = {
  defaultPreferences,

  async getStudentSettings({ expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    const user = await getAuthenticatedUser(supabase, expectedUserId);
    const [profileResponse, systemSettingsResponse] = await Promise.all([
      supabase
        .from('profiles')
        .select('id,email,is_active,last_seen_at,metadata,created_at,updated_at')
        .eq('id', user.id)
        .maybeSingle(),
      supabase
        .from('system_settings')
        .select('key,value,is_public,description')
        .eq('is_public', true),
    ]);

    const profile = assertNoError(profileResponse, 'Student settings profile query');
    const publicSystemSettings = assertNoError(systemSettingsResponse, 'Public system settings query') || [];
    const metadata = profile?.metadata || {};

    return {
      account: {
        email: profile?.email || user.email || '',
        isActive: profile?.is_active ?? true,
        lastSeenAt: profile?.last_seen_at,
        lastSeenLabel: formatDateLabel(profile?.last_seen_at),
      },
      metadata,
      preferences: getPreferences(metadata),
      publicSystemSettings,
    };
  },

  async updateStudentSettings(preferences, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    const user = await getAuthenticatedUser(supabase, expectedUserId);
    const currentProfile = assertNoError(
      await supabase
        .from('profiles')
        .select('metadata')
        .eq('id', user.id)
        .maybeSingle(),
      'Current settings metadata query',
    );
    const metadata = currentProfile?.metadata || {};
    const nextPreferences = {
      ...getPreferences(metadata),
      ...preferences,
    };

    return assertNoError(
      await supabase
        .from('profiles')
        .update({
          metadata: {
            ...metadata,
            studentPreferences: nextPreferences,
          },
        })
        .eq('id', user.id)
        .select('id,metadata,updated_at')
        .single(),
      'Student settings update',
    );
  },

  async requestPasswordReset({ email, redirectTo } = {}, { expectedUserId } = {}) {
    const supabase = requireSupabaseClient();
    const user = await getAuthenticatedUser(supabase, expectedUserId);
    const resetEmail = email || user.email;

    if (!resetEmail) {
      throw new Error('No email address is available for password reset.');
    }

    const { error } = await supabase.auth.resetPasswordForEmail(resetEmail, {
      redirectTo,
    });

    if (error) {
      throw error;
    }

    return { email: resetEmail };
  },
};
