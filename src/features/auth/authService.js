import { requireSupabaseClient } from '@/lib/supabaseClient.js';
import { ROLES } from '@/constants/roles.js';
import { ROUTES } from '@/constants/routes.js';

function getRedirectUrl(path) {
  return `${window.location.origin}${path}`;
}

function createAuthError(message, code, details = {}) {
  const error = new Error(message);
  error.code = code;
  Object.assign(error, details);
  return error;
}

function isAlreadyRegisteredError(error) {
  const message = error?.message?.toLowerCase() || '';
  const code = error?.code?.toLowerCase() || '';

  return message.includes('user already registered') || code.includes('user_already');
}

async function resolveLoginEmail(supabase, identifier) {
  const normalizedIdentifier = identifier.trim();
  const isEmailLogin = normalizedIdentifier.includes('@');

  if (isEmailLogin) {
    return normalizedIdentifier;
  }

  const { data: resolvedEmail, error: resolveError } = await supabase.rpc('resolve_login_email_by_matric', {
    p_matric_number: normalizedIdentifier,
  });

  if (resolveError) {
    throw createAuthError(
      'Matric number login is not fully configured yet. Apply the Supabase schema helper or contact an administrator.',
      'MATRIC_RESOLUTION_FAILED',
    );
  }

  if (!resolvedEmail) {
    throw createAuthError('No account was found for this matric number.', 'MATRIC_NOT_FOUND');
  }

  return resolvedEmail;
}

export const authService = {
  async getSession() {
    const supabase = requireSupabaseClient();
    const { data, error } = await supabase.auth.getSession();

    if (error) {
      throw error;
    }

    return data.session;
  },

  async getAccountContext(userId) {
    const supabase = requireSupabaseClient();
    const [{ data: profile, error: profileError }, { data: roleRows, error: rolesError }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
      supabase.from('user_roles').select('role').eq('user_id', userId).eq('is_active', true),
    ]);

    if (profileError) {
      throw profileError;
    }

    if (rolesError) {
      throw rolesError;
    }

    const roleSet = new Set((roleRows || []).map((row) => row.role));

    if (profile?.primary_role) {
      roleSet.add(profile.primary_role);
    }

    return {
      profile,
      roles: [...roleSet],
    };
  },

  async login({ identifier, password }) {
    const supabase = requireSupabaseClient();
    const loginEmail = await resolveLoginEmail(supabase, identifier);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password,
    });

    if (error) {
      if (error.message?.toLowerCase().includes('email not confirmed')) {
        throw createAuthError(
          'Your student account exists, but the email attached to your matric number has not been confirmed yet. Confirm it from your inbox, or resend the confirmation email.',
          'EMAIL_NOT_CONFIRMED',
          { loginEmail },
        );
      }

      throw error;
    }

    return data;
  },

  async resendConfirmation({ identifier }) {
    const supabase = requireSupabaseClient();
    const email = await resolveLoginEmail(supabase, identifier);

    const { data, error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: getRedirectUrl('/login'),
      },
    });

    if (error) {
      throw error;
    }

    return data;
  },

  async register({ department, email, firstName, lastName, level, matricNumber, password }) {
    const supabase = requireSupabaseClient();
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedMatricNumber = matricNumber.trim();

    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: {
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          matric_number: normalizedMatricNumber,
          department: department.trim(),
          level: level.trim(),
        },
        emailRedirectTo: getRedirectUrl('/login'),
      },
    });

    if (error) {
      if (isAlreadyRegisteredError(error)) {
        throw createAuthError(
          'An auth account already exists for this email in the Supabase project connected to this app. Delete it from Authentication > Users, or use a different email address.',
          'AUTH_USER_ALREADY_REGISTERED',
          { email: normalizedEmail },
        );
      }

      throw error;
    }

    return data;
  },

  async adminExists() {
    const supabase = requireSupabaseClient();
    const { data, error } = await supabase.rpc('admin_exists');

    if (error) {
      throw error;
    }

    return Boolean(data);
  },

  async setupFirstAdmin({ adminTitle, email, fullName, password }) {
    const supabase = requireSupabaseClient();
    const adminExists = await this.adminExists();

    if (adminExists) {
      throw new Error('Admin setup has been disabled.');
    }

    const existingSession = await this.getSession();
    let data = { session: existingSession, user: existingSession?.user || null };

    if (!existingSession?.user) {
      const { data: signUpData, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            admin_title: adminTitle,
            first_admin_setup: true,
            full_name: fullName,
          },
          emailRedirectTo: getRedirectUrl('/admin-setup'),
        },
      });

      if (error) {
        throw error;
      }

      data = signUpData;
    } else if (existingSession.user.email !== email) {
      throw new Error('The active session email does not match the admin setup email.');
    }

    const userId = data.user?.id;

    if (!data.session || !userId) {
      throw new Error(
        'Admin auth account was created, but email confirmation is required before setup can be completed. Confirm the email, then run setup again.',
      );
    }

    const { error: setupError } = await supabase.rpc('bootstrap_first_admin', {
      p_admin_title: adminTitle,
      p_full_name: fullName,
      p_user_id: userId,
    });

    if (setupError) {
      throw setupError;
    }

    return data;
  },

  async forgotPassword({ email }) {
    const supabase = requireSupabaseClient();

    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: getRedirectUrl('/login'),
    });

    if (error) {
      throw error;
    }

    return data;
  },

  async signOut() {
    const supabase = requireSupabaseClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      throw error;
    }
  },
};

export function getRoleRedirectPath(roles = []) {
  if (roles.includes(ROLES.admin)) {
    return ROUTES.adminDashboard;
  }

  if (roles.includes(ROLES.candidate)) {
    return ROUTES.candidateDashboard;
  }

  return ROUTES.studentDashboard;
}
