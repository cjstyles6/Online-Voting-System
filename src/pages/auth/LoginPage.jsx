import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Alert } from '@/components/ui/Alert.jsx';
import { AuthInput } from '@/components/forms/AuthInput.jsx';
import { PasswordInput } from '@/components/forms/PasswordInput.jsx';
import { useToast } from '@/components/ui/Toast.jsx';
import { ROUTES } from '@/constants/routes.js';
import { authService, getRoleRedirectPath } from '@/features/auth/authService.js';
import { loginSchema } from '@/features/auth/authSchemas.js';
import { useAuth } from '@/hooks/useAuth.js';

export function LoginPage() {
  const navigate = useNavigate();
  const { hydrateAuth } = useAuth();
  const { showToast } = useToast();
  const [alert, setAlert] = useState(null);
  const [canResendConfirmation, setCanResendConfirmation] = useState(false);
  const [isResendingConfirmation, setIsResendingConfirmation] = useState(false);
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    getValues,
  } = useForm({
    defaultValues: {
      identifier: '',
      password: '',
    },
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(values) {
    setAlert(null);
    setCanResendConfirmation(false);

    try {
      const result = await authService.login(values);
      const account = await authService.getAccountContext(result.user.id);
      const redirectPath = getRoleRedirectPath(account.roles);

      hydrateAuth({
        profile: account.profile,
        roles: account.roles,
        session: result.session,
        user: result.user,
      });

      showToast({
        type: 'success',
        title: 'Login successful',
        message: 'Redirecting to your workspace.',
      });
      navigate(redirectPath, { replace: true });
    } catch (error) {
      const emailNotConfirmed = error.code === 'EMAIL_NOT_CONFIRMED';

      setCanResendConfirmation(emailNotConfirmed);
      setAlert({
        type: 'error',
        title: 'Login failed',
        message: error.message || 'Unable to login. Please check your credentials and try again.',
      });
    }
  }

  async function handleResendConfirmation() {
    setIsResendingConfirmation(true);
    setAlert(null);

    try {
      await authService.resendConfirmation({ identifier: getValues('identifier') });
      setCanResendConfirmation(false);
      setAlert({
        type: 'success',
        title: 'Confirmation email sent',
        message: 'Check the email address linked to your matric number, then return here to login.',
      });
      showToast({
        type: 'success',
        title: 'Confirmation email sent',
        message: 'Use the confirmation link before logging in.',
      });
    } catch (error) {
      setAlert({
        type: 'error',
        title: 'Unable to resend confirmation',
        message: error.message || 'Please try again or contact an administrator.',
      });
    } finally {
      setIsResendingConfirmation(false);
    }
  }

  return (
    <div className="rounded-lg border border-white/14 bg-white p-6 text-slate-950 shadow-[0_30px_100px_rgba(0,0,0,0.28)] sm:p-8">
      <div>
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">Welcome back</p>
          <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">Secure access</span>
        </div>
        <h2 className="mt-3 text-3xl font-bold tracking-tight">Login to your account</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Access your workspace using your matric number or admin email.
        </p>
      </div>

      <div className="mt-6">
        <Alert {...alert} />
        {canResendConfirmation ? (
          <button
            className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-bold text-blue-800 transition hover:-translate-y-0.5 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-70"
            disabled={isResendingConfirmation}
            onClick={handleResendConfirmation}
            type="button"
          >
            {isResendingConfirmation ? 'Sending confirmation...' : 'Resend confirmation email'}
          </button>
        ) : null}
      </div>

      <form className="mt-6 space-y-5" onSubmit={handleSubmit(onSubmit)}>
        <AuthInput
          autoComplete="username"
          error={errors.identifier}
          label="Matric Number / Admin Email"
          name="identifier"
          placeholder="CSC/2021/001 or admin@university.edu"
          register={register}
        />
        <PasswordInput error={errors.password} register={register} />

        <div className="flex items-center justify-end">
          <Link className="text-sm font-bold text-blue-700 hover:text-blue-900" to={ROUTES.auth.forgotPassword}>
            Forgot password?
          </Link>
        </div>

        <button
          className="min-h-12 w-full rounded-lg bg-[#0b1f4d] px-5 py-3 text-sm font-bold text-white shadow-xl shadow-blue-950/20 transition hover:-translate-y-0.5 hover:bg-[#103b7a] disabled:cursor-not-allowed disabled:opacity-70"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? 'Signing in...' : 'Login'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        New to the platform?{' '}
        <Link className="font-bold text-blue-700 hover:text-blue-900" to={ROUTES.auth.register}>
          Create an account
        </Link>
      </p>
    </div>
  );
}
