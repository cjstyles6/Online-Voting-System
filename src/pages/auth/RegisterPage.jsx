import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Alert } from '@/components/ui/Alert.jsx';
import { AuthInput } from '@/components/forms/AuthInput.jsx';
import { PasswordInput } from '@/components/forms/PasswordInput.jsx';
import { useToast } from '@/components/ui/Toast.jsx';
import { ROUTES } from '@/constants/routes.js';
import { authService } from '@/features/auth/authService.js';
import { registerSchema } from '@/features/auth/authSchemas.js';

export function RegisterPage() {
  const [alert, setAlert] = useState(null);
  const { showToast } = useToast();
  const navigate = useNavigate();
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    reset,
  } = useForm({
    defaultValues: {
      firstName: '',
      lastName: '',
      matricNumber: '',
      department: '',
      level: '',
      email: '',
      password: '',
    },
    resolver: zodResolver(registerSchema),
  });

  async function onSubmit(values) {
    setAlert(null);

	  try {
	    const result = await authService.register(values);
	    const message = result.session
	      ? 'Your account is verified and ready. You can login now.'
	      : 'Check your email for confirmation, then return to login.';

	    reset();
	    setAlert({
	      type: 'success',
	      title: result.session ? 'Registration complete' : 'Registration started',
	      message,
	    });
	    showToast({
	      type: 'success',
	      title: 'Student account created',
	      message,
	    });
      navigate(ROUTES.auth.login, { replace: true });
    } catch (error) {
      setAlert({
        type: 'error',
        title: 'Registration failed',
        message: error.message || 'Unable to create account. Please try again.',
      });
    }
  }

  return (
    <div className="rounded-lg border border-white/14 bg-white p-5 text-slate-950 shadow-[0_30px_100px_rgba(0,0,0,0.28)] sm:p-6">
      <div>
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">Student onboarding</p>
          <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">Voter profile</span>
        </div>
        <h2 className="mt-2 text-2xl font-bold tracking-tight">Create your account</h2>
        <p className="mt-1.5 text-sm leading-5 text-slate-600">
          Register with student details. Your matric number will be used for login.
        </p>
      </div>

      <div className="mt-4">
        <Alert {...alert} />
      </div>

      <form className="mt-4 grid gap-x-4 gap-y-3 sm:grid-cols-2" onSubmit={handleSubmit(onSubmit)}>
        <AuthInput error={errors.firstName} label="First name" name="firstName" register={register} />
        <AuthInput error={errors.lastName} label="Last name" name="lastName" register={register} />
        <AuthInput
          error={errors.matricNumber}
          label="Matric number"
          name="matricNumber"
          placeholder="CSC/2021/001"
          register={register}
        />
        <AuthInput
          error={errors.level}
          label="Level"
          name="level"
          placeholder="400"
          register={register}
        />
        <div className="sm:col-span-2">
          <AuthInput
            error={errors.department}
            label="Department"
            name="department"
            placeholder="Computer Science"
            register={register}
          />
        </div>
        <div className="sm:col-span-2">
          <AuthInput
            autoComplete="email"
            error={errors.email}
            label="Email address"
            name="email"
            placeholder="student@university.edu"
            register={register}
            type="email"
          />
        </div>
        <div className="sm:col-span-2">
          <PasswordInput autoComplete="new-password" error={errors.password} register={register} />
        </div>

        <button
          className="min-h-12 rounded-lg bg-[#0b1f4d] px-5 py-3 text-sm font-bold text-white shadow-xl shadow-blue-950/20 transition hover:-translate-y-0.5 hover:bg-[#103b7a] disabled:cursor-not-allowed disabled:opacity-70 sm:col-span-2"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-600">
        Already registered?{' '}
        <Link className="font-bold text-blue-700 hover:text-blue-900" to={ROUTES.auth.login}>
          Login
        </Link>
      </p>
    </div>
  );
}
