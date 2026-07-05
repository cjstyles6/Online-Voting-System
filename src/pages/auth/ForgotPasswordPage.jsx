import { useState } from 'react';
import { Link } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Mail } from 'lucide-react';
import { Alert } from '@/components/ui/Alert.jsx';
import { AuthInput } from '@/components/forms/AuthInput.jsx';
import { useToast } from '@/components/ui/Toast.jsx';
import { ROUTES } from '@/constants/routes.js';
import { authService } from '@/features/auth/authService.js';
import { forgotPasswordSchema } from '@/features/auth/authSchemas.js';

export function ForgotPasswordPage() {
  const [alert, setAlert] = useState(null);
  const { showToast } = useToast();
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm({
    defaultValues: {
      email: '',
    },
    resolver: zodResolver(forgotPasswordSchema),
  });

  async function onSubmit(values) {
    setAlert(null);

    try {
      await authService.forgotPassword(values);
      setAlert({
        type: 'success',
        title: 'Reset link sent',
        message: 'Check your email for password reset instructions.',
      });
      showToast({
        type: 'success',
        title: 'Reset link sent',
        message: 'Check your email inbox.',
      });
    } catch (error) {
      setAlert({
        type: 'error',
        title: 'Unable to send reset link',
        message: error.message || 'Please try again with a valid email address.',
      });
    }
  }

  return (
    <div className="rounded-2xl border border-white/14 bg-white p-6 text-slate-950 shadow-[0_30px_100px_rgba(0,0,0,0.28)] sm:p-8">
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">Account recovery</p>
        <h2 className="mt-3 text-3xl font-bold">Reset your password</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Enter your account email and we will send reset instructions through Supabase Auth.
        </p>
      </div>

      <div className="mt-6">
        <Alert {...alert} />
      </div>

      <form className="mt-6 space-y-5" onSubmit={handleSubmit(onSubmit)}>
        <AuthInput
          autoComplete="email"
          error={errors.email}
          icon={Mail}
          label="Email address"
          name="email"
          placeholder="student@university.edu"
          register={register}
          type="email"
        />

        <button
          className="min-h-12 w-full rounded-2xl bg-[#0b1f4d] px-5 py-3 text-sm font-bold text-white shadow-xl shadow-blue-950/20 transition hover:-translate-y-0.5 hover:bg-[#103b7a] disabled:cursor-not-allowed disabled:opacity-70"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? 'Sending link...' : 'Send reset link'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        Remembered your password?{' '}
        <Link className="font-bold text-blue-700 hover:text-blue-900" to={ROUTES.auth.login}>
          Back to login
        </Link>
      </p>
    </div>
  );
}
