import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { AlertCircle, Hash, Save, ToggleRight } from 'lucide-react';
import { AdminButton, SectionCard } from '@/components/admin/ui';
import { cn } from '@/utils/cn';

const positionSchema = z.object({
  title: z.string().trim().min(3, 'Position title must be at least 3 characters'),
  slug: z.string().trim().min(3, 'Slug must be at least 3 characters').regex(/^[a-z0-9-]+$/, 'Use lowercase letters, numbers, and hyphens only'),
  description: z.string().trim().min(15, 'Description must be at least 15 characters'),
  seats: z.coerce.number().int().min(1, 'At least one seat is required'),
  maxCandidates: z.preprocess(
    (value) => (value === '' || value == null ? undefined : Number(value)),
    z.number().int().min(1, 'Maximum candidates must be greater than 0').optional(),
  ),
  displayOrder: z.coerce.number().int().min(1, 'Display order starts at 1'),
  isActive: z.boolean().default(true),
  eligibilityRules: z.string().trim().min(10, 'Add a short eligibility rule'),
});

const inputClassName =
  'min-h-12 w-full rounded-2xl border border-slate-200/80 bg-white/82 px-4 text-sm font-semibold text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-700/10';

function toSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function FieldError({ message }) {
  if (!message) return null;

  return (
    <p className="mt-2 flex items-center gap-1.5 text-xs font-bold text-red-600">
      <AlertCircle className="h-3.5 w-3.5" />
      {message}
    </p>
  );
}

export default function PositionForm({ defaultValues, mode = 'create', onSubmit, submitError }) {
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(positionSchema),
    defaultValues: {
      title: '',
      slug: '',
      description: '',
      seats: 1,
      maxCandidates: 5,
      displayOrder: 1,
      isActive: true,
      eligibilityRules: 'Only verified students eligible for this election may contest this position.',
      ...defaultValues,
    },
  });

  const title = watch('title');
  const slug = watch('slug');
  const isActive = watch('isActive');

  useEffect(() => {
    if (mode === 'create' && title && !slug) {
      setValue('slug', toSlug(title), { shouldValidate: true });
    }
  }, [mode, setValue, slug, title]);

  return (
    <form className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]" onSubmit={handleSubmit(onSubmit)}>
      <SectionCard
        title={mode === 'edit' ? 'Edit Position' : 'Create Position'}
        description="Configure the ballot office, limits, order, and eligibility rules."
        contentClassName="space-y-5"
      >
        {submitError && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-700">
            {submitError}
          </div>
        )}

        <div className="grid gap-5 md:grid-cols-2">
          <label className="block md:col-span-2">
            <span className="mb-2 block text-sm font-black text-slate-800">Position Title</span>
            <input {...register('title')} className={inputClassName} placeholder="e.g. President" />
            <FieldError message={errors.title?.message} />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-black text-slate-800">Slug</span>
            <input {...register('slug')} className={inputClassName} placeholder="president" />
            <FieldError message={errors.slug?.message} />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-black text-slate-800">Display Order</span>
            <input type="number" min="1" {...register('displayOrder')} className={inputClassName} />
            <FieldError message={errors.displayOrder?.message} />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-black text-slate-800">Number of Seats</span>
            <input type="number" min="1" {...register('seats')} className={inputClassName} />
            <FieldError message={errors.seats?.message} />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-black text-slate-800">Maximum Candidates</span>
            <input type="number" min="1" {...register('maxCandidates')} className={inputClassName} placeholder="Optional" />
            <FieldError message={errors.maxCandidates?.message} />
          </label>

          <label className="block md:col-span-2">
            <span className="mb-2 block text-sm font-black text-slate-800">Description</span>
            <textarea
              {...register('description')}
              className={cn(inputClassName, 'min-h-32 resize-none py-3 leading-6')}
              placeholder="Describe this office and its responsibilities."
            />
            <FieldError message={errors.description?.message} />
          </label>

          <label className="block md:col-span-2">
            <span className="mb-2 block text-sm font-black text-slate-800">Eligibility Rules Placeholder</span>
            <textarea
              {...register('eligibilityRules')}
              className={cn(inputClassName, 'min-h-28 resize-none py-3 leading-6')}
              placeholder="Define who can contest this position."
            />
            <FieldError message={errors.eligibilityRules?.message} />
          </label>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100/80 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/75 px-4 py-3 shadow-sm">
            <input className="h-4 w-4 accent-[#0b2d63]" type="checkbox" {...register('isActive')} />
            <span className="text-sm font-black text-slate-800">Position is active</span>
          </label>

          <AdminButton icon={Save} isLoading={isSubmitting} type="submit">
            {mode === 'edit' ? 'Save Position' : 'Create Position'}
          </AdminButton>
        </div>
      </SectionCard>

      <aside className="rounded-2xl border border-white/70 bg-[#06152d] p-5 text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)]">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#0b2d63]">
          <Hash className="h-6 w-6" />
        </div>
        <h3 className="mt-5 text-lg font-black">Position Summary</h3>
        <div className="mt-5 space-y-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-100/60">Title</p>
            <p className="mt-1 text-sm font-bold text-blue-50">{watch('title') || 'Untitled position'}</p>
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-100/60">Slug</p>
            <p className="mt-1 text-sm font-bold text-blue-50">{watch('slug') || 'not-set'}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/10 p-3">
              <p className="text-xs font-black text-blue-100/60">Seats</p>
              <p className="mt-1 text-lg font-black text-white">{watch('seats')}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-3">
              <p className="text-xs font-black text-blue-100/60">Max</p>
              <p className="mt-1 text-lg font-black text-white">{watch('maxCandidates')}</p>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
            <div className="flex items-center gap-2">
              <ToggleRight className="h-4 w-4 text-cyan-200" />
              <p className="text-sm font-black">{isActive ? 'Active on ballot' : 'Hidden from ballot'}</p>
            </div>
            <p className="mt-2 text-xs font-semibold leading-5 text-blue-50/76">
              Active positions are available for candidate assignment and ballot review.
            </p>
          </div>
        </div>
      </aside>
    </form>
  );
}
