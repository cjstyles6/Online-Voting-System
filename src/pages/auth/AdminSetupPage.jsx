import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { BriefcaseBusiness, Mail, User } from 'lucide-react';
import { Alert } from '@/components/ui/Alert.jsx';
import { AuthInput } from '@/components/forms/AuthInput.jsx';
import { PasswordInput } from '@/components/forms/PasswordInput.jsx';
import { useToast } from '@/components/ui/Toast.jsx';
import { ROUTES } from '@/constants/routes.js';
import { authService } from '@/features/auth/authService.js';
import { adminSetupSchema } from '@/features/auth/authSchemas.js';

export function AdminSetupPage() {
  const [alert, setAlert] = useState(null);
  const { showToast } = useToast();
  const [isChecking, setIsChecking] = useState(true);
  const [isDisabled, setIsDisabled] = useState(false);
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    reset,
  } = useForm({
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      adminTitle: '',
    },
    resolver: zodResolver(adminSetupSchema),
  });

  useEffect(() => {
    async function checkAdminState() {
      try {
        const adminExists = await authService.adminExists();
        setIsDisabled(adminExists);
      } catch (error) {
        setAlert({
          type: 'error',
          title: 'Unable to check setup status',
          message: error.message || 'Please confirm Supabase is configured correctly.',
        });
      } finally {
        setIsChecking(false);
      }
    }

    checkAdminState();
  }, []);

  async function onSubmit(values) {
    setAlert(null);

    try {
      await authService.setupFirstAdmin(values);
      reset();
      setIsDisabled(true);
      setAlert({
        type: 'success',
        title: 'Admin setup completed',
        message: 'The first admin account has been created. You can now log in.',
      });
      showToast({
        type: 'success',
        title: 'First admin created',
        message: 'Admin setup is now disabled.',
      });
    } catch (error) {
      setAlert({
        type: 'error',
        title: 'Admin setup failed',
        message: error.message || 'Unable to create the first admin account.',
      });
    }
  }

  if (isChecking) {
    return (
      <div className="rounded-2xl border border-white/14 bg-white p-8 text-slate-950 shadow-[0_30px_100px_rgba(0,0,0,0.28)]">
        <p className="text-sm font-bold text-slate-600">Checking admin setup status...</p>
      </div>
    );
  }

  if (isDisabled) {
    return (
      <div className="rounded-2xl border border-white/14 bg-white p-8 text-slate-950 shadow-[0_30px_100px_rgba(0,0,0,0.28)]">
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">Admin setup</p>
        <h2 className="mt-3 text-3xl font-bold">Admin setup has been disabled</h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          A system admin already exists. Future admins must be created by an existing administrator from the dashboard.
        </p>
        <div className="mt-6">
          <Alert {...alert} />
        </div>
        <Link className="mt-6 inline-flex font-bold text-blue-700 hover:text-blue-900" to={ROUTES.auth.login}>
          Go to login
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/14 bg-white p-6 text-slate-950 shadow-[0_30px_100px_rgba(0,0,0,0.28)] sm:p-8">
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">Hidden setup</p>
        <h2 className="mt-3 text-3xl font-bold">Create first admin</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          This setup works only before the first admin exists.
        </p>
      </div>

      <div className="mt-6">
        <Alert {...alert} />
      </div>

      <form className="mt-6 space-y-5" onSubmit={handleSubmit(onSubmit)}>
        <AuthInput error={errors.fullName} icon={User} label="Full name" name="fullName" register={register} />
        <AuthInput
          autoComplete="email"
          error={errors.email}
          icon={Mail}
          label="Email address"
          name="email"
          placeholder="admin@university.edu"
          register={register}
          type="email"
        />
        <AuthInput
          error={errors.adminTitle}
          icon={BriefcaseBusiness}
          label="Admin title"
          name="adminTitle"
          placeholder="Election Administrator"
          register={register}
        />
        <PasswordInput autoComplete="new-password" error={errors.password} register={register} />

        <button
          className="min-h-12 w-full rounded-2xl bg-[#0b1f4d] px-5 py-3 text-sm font-bold text-white shadow-xl shadow-blue-950/20 transition hover:-translate-y-0.5 hover:bg-[#103b7a] disabled:cursor-not-allowed disabled:opacity-70"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? 'Creating admin...' : 'Create first admin'}
        </button>
      </form>
    </div>
  );
}
