import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { AlertCircle, Globe2, ImagePlus, Save, UserRound } from 'lucide-react';

const profileSchema = z.object({
  displayName: z.string().min(2, 'Display name is required.').max(90, 'Keep names under 90 characters.'),
  slogan: z.string().min(8, 'Slogan should be at least 8 characters.').max(90, 'Keep slogans under 90 characters.'),
  bio: z.string().min(40, 'Bio should be at least 40 characters.').max(420, 'Bio should stay under 420 characters.'),
  manifesto: z.string().min(80, 'Manifesto should be at least 80 characters.').max(1200, 'Manifesto should stay under 1200 characters.'),
  email: z.string().email('Use a valid campaign email.'),
  phone: z.string().min(8, 'Add a reachable campaign phone number.'),
  website: z.string().url('Use a full URL such as https://example.com').optional().or(z.literal('')),
  instagram: z.string().optional(),
  linkedin: z.string().optional(),
  imagePath: z.string().optional(),
  bannerImage: z.string().optional(),
});
const profileUploadPlaceholders = [
  { id: 'profile-image', title: 'Profile image', description: 'Candidate image path can be saved when storage is ready', icon: UserRound },
  { id: 'banner', title: 'Campaign banner', description: 'Optional banner path stored in campaign links', icon: Globe2 },
];

function Field({ error, label, children }) {
  return (
    <label className="block">
      <span className="text-sm font-black text-slate-800">{label}</span>
      <span className="mt-2 block">{children}</span>
      {error ? (
        <span className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-red-600">
          <AlertCircle size={14} />
          {error.message}
        </span>
      ) : null}
    </label>
  );
}

const inputClass =
  'w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#0b2d63] focus:ring-4 focus:ring-[#0b2d63]/10';

export function CandidateProfileForm({
  defaultValues,
  disabledReason = '',
  isDisabled = false,
  isSubmitting = false,
  onPreviewChange,
  onSubmit,
}) {
  const {
    formState: { errors, isDirty },
    handleSubmit,
    register,
    reset,
    watch,
  } = useForm({
    defaultValues,
    resolver: zodResolver(profileSchema),
    mode: 'onChange',
  });

  useEffect(() => {
    const subscription = watch((value) => onPreviewChange(value));
    return () => subscription.unsubscribe();
  }, [onPreviewChange, watch]);

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  return (
    <form className="candidate-reveal space-y-6" onSubmit={handleSubmit(onSubmit)}>
      {isDisabled ? (
        <section className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm font-bold leading-6 text-amber-800">
          {disabledReason || 'Campaign editing is unavailable outside the campaign period.'}
        </section>
      ) : null}

      <section className="rounded-lg border border-white/80 bg-white/88 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl">
        <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">Campaign media</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {profileUploadPlaceholders.map((item) => {
            const Icon = item.icon || ImagePlus;

            return (
              <button
                className="flex min-h-36 flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50/80 p-5 text-center transition hover:-translate-y-0.5 hover:border-[#0b2d63] hover:bg-blue-50/60 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:border-slate-300 disabled:hover:bg-slate-50/80"
                disabled={isDisabled}
                key={item.id}
                type="button"
              >
                <Icon className="text-[#0b2d63]" size={28} />
                <span className="mt-3 text-sm font-black text-slate-900">{item.title}</span>
                <span className="mt-1 text-xs font-semibold leading-5 text-slate-500">{item.description}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-lg border border-white/80 bg-white/88 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl">
        <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">Campaign story</p>
        <div className="mt-5 grid gap-5">
          <Field error={errors.displayName} label="Display name">
            <input className={inputClass} disabled={isDisabled} placeholder="Name shown to voters" {...register('displayName')} />
          </Field>
          <Field error={errors.slogan} label="Slogan">
            <input className={inputClass} disabled={isDisabled} placeholder="Your campaign slogan" {...register('slogan')} />
          </Field>
          <Field error={errors.bio} label="Bio">
            <textarea className={`${inputClass} min-h-32 resize-y`} disabled={isDisabled} placeholder="Introduce yourself to voters" {...register('bio')} />
          </Field>
          <Field error={errors.manifesto} label="Manifesto">
            <textarea className={`${inputClass} min-h-44 resize-y`} disabled={isDisabled} placeholder="Share your campaign manifesto" {...register('manifesto')} />
          </Field>
        </div>
      </section>

      <section className="rounded-lg border border-white/80 bg-white/88 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl">
        <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">Links and contact</p>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <Field error={errors.email} label="Campaign email">
            <input className={inputClass} disabled={isDisabled} {...register('email')} />
          </Field>
          <Field error={errors.phone} label="Contact phone">
            <input className={inputClass} disabled={isDisabled} {...register('phone')} />
          </Field>
          <Field error={errors.website} label="Website">
            <input className={inputClass} disabled={isDisabled} {...register('website')} />
          </Field>
          <Field error={errors.instagram} label="Instagram">
            <input className={inputClass} disabled={isDisabled} {...register('instagram')} />
          </Field>
          <Field error={errors.linkedin} label="LinkedIn">
            <input className={inputClass} disabled={isDisabled} {...register('linkedin')} />
          </Field>
          <Field error={errors.imagePath} label="Candidate image path">
            <input className={inputClass} disabled={isDisabled} {...register('imagePath')} />
          </Field>
          <Field error={errors.bannerImage} label="Campaign banner path">
            <input className={inputClass} disabled={isDisabled} {...register('bannerImage')} />
          </Field>
        </div>
      </section>

      <section className="sticky bottom-4 rounded-lg border border-slate-200 bg-white/92 p-4 shadow-[0_20px_70px_rgba(15,23,42,0.12)] backdrop-blur-xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-semibold text-slate-500">
            {isDisabled ? disabledReason || 'Campaign editing is locked.' : isDirty ? 'Unsaved candidate profile changes.' : 'Profile is synced with Supabase.'}
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-black text-slate-700 transition hover:-translate-y-0.5 hover:border-blue-200"
              disabled={isSubmitting || isDisabled}
              type="submit"
            >
              <Save size={17} />
              Save Profile
            </button>
            <button
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#071832] px-5 py-2.5 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-[#0b2d63]"
              disabled={isSubmitting || isDisabled}
              type="submit"
            >
              {isSubmitting ? 'Saving...' : 'Validate Profile'}
            </button>
          </div>
        </div>
      </section>
    </form>
  );
}
