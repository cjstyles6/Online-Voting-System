import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { AdminButton, StatusBadge } from '@/components/admin/ui';
import { useCreateElection } from '@/hooks/mutations/useCreateElection.js';
import { useUpdateElection } from '@/hooks/mutations/useUpdateElection.js';
import { cn } from '@/utils/cn';

const electionSchema = z
  .object({
    title: z.string().trim().min(5, 'Title must be at least 5 characters'),
    type: z.string().min(1, 'Please select an election type'),
    academicSession: z.string().trim().min(3, 'Academic session is required'),
    description: z.string().trim().min(20, 'Provide a detailed description'),
    status: z.enum(['draft', 'scheduled', 'active', 'paused', 'completed', 'archived', 'cancelled']),
    nominationStartsAt: z.string().optional(),
    nominationEndsAt: z.string().optional(),
    campaignStartsAt: z.string().optional(),
    campaignEndsAt: z.string().optional(),
    votingStartsAt: z.string().min(1, 'Voting start date is required'),
    votingEndsAt: z.string().min(1, 'Voting end date is required'),
    timezone: z.string().trim().min(1, 'Timezone is required'),
    visibility: z.enum(['admin_only', 'published']),
    resultVisibility: z.enum(['after_review', 'immediate', 'manual']),
    candidateApprovalRequired: z.boolean(),
    maxSelectionsPerPosition: z.coerce.number().min(1).max(10),
    rules: z.string().optional(),
  })
  .refine((values) => !values.votingStartsAt || !values.votingEndsAt || new Date(values.votingEndsAt) > new Date(values.votingStartsAt), {
    message: 'Voting end date must be after the start date',
    path: ['votingEndsAt'],
  })
  .refine((values) => !values.nominationStartsAt || !values.nominationEndsAt || new Date(values.nominationEndsAt) > new Date(values.nominationStartsAt), {
    message: 'Nomination end date must be after the start date',
    path: ['nominationEndsAt'],
  })
  .refine((values) => !values.campaignStartsAt || !values.campaignEndsAt || new Date(values.campaignEndsAt) > new Date(values.campaignStartsAt), {
    message: 'Campaign end date must be after the start date',
    path: ['campaignEndsAt'],
  })
  .refine((values) => !values.campaignEndsAt || !values.votingStartsAt || new Date(values.campaignEndsAt) <= new Date(values.votingStartsAt), {
    message: 'Campaign must end before voting starts',
    path: ['campaignEndsAt'],
  })
  .refine(
    (values) =>
      !values.nominationEndsAt ||
      !(values.campaignStartsAt || values.votingStartsAt) ||
      new Date(values.nominationEndsAt) <= new Date(values.campaignStartsAt || values.votingStartsAt),
    {
      message: 'Nomination must end before the next election phase',
      path: ['nominationEndsAt'],
    },
  )
  .refine((values) => !values.nominationStartsAt === !values.nominationEndsAt, {
    message: 'Add both nomination dates or leave both empty',
    path: ['nominationEndsAt'],
  })
  .refine((values) => !values.campaignStartsAt === !values.campaignEndsAt, {
    message: 'Add both campaign dates or leave both empty',
    path: ['campaignEndsAt'],
  });

const electionTypes = ['General', 'Faculty', 'Departmental', 'Club', 'Alumni', 'Event'];
const electionStatuses = ['draft', 'scheduled', 'active', 'paused', 'completed', 'archived', 'cancelled'];

function normalizeDateTimeLocal(value) {
  if (!value) {
    return '';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return offsetDate.toISOString().slice(0, 16);
}

function statusLabel(status) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function FieldError({ message }) {
  if (!message) {
    return null;
  }

  return (
    <p className="mt-2 flex items-center gap-1.5 text-xs font-bold text-red-600">
      <AlertCircle className="h-3.5 w-3.5" />
      {message}
    </p>
  );
}

const inputClassName =
  'min-h-12 w-full rounded-lg border border-slate-200/80 bg-white/82 px-4 text-sm font-semibold text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-700/10';

export default function CreateElectionForm({
  defaultValues,
  mode = 'create',
  onSuccess,
}) {
  const [step, setStep] = useState(1);
  const [createdElection, setCreatedElection] = useState(null);
  const createElection = useCreateElection();
  const updateElection = useUpdateElection(defaultValues?.id);
  const totalSteps = 2;
  const normalizedDefaults = {
    ...defaultValues,
    status: defaultValues?.statusRaw || defaultValues?.status?.toLowerCase?.() || 'draft',
    type: defaultValues?.type || defaultValues?.rules?.election_type || '',
    nominationStartsAt: normalizeDateTimeLocal(defaultValues?.nominationStartsAt),
    nominationEndsAt: normalizeDateTimeLocal(defaultValues?.nominationEndsAt),
    campaignStartsAt: normalizeDateTimeLocal(defaultValues?.campaignStartsAt),
    campaignEndsAt: normalizeDateTimeLocal(defaultValues?.campaignEndsAt),
    votingStartsAt: normalizeDateTimeLocal(defaultValues?.votingStartsAt || defaultValues?.startDate),
    votingEndsAt: normalizeDateTimeLocal(defaultValues?.votingEndsAt || defaultValues?.endDate),
    resultsPublishedAt: normalizeDateTimeLocal(defaultValues?.resultsPublishedAt),
  };
  const mutation = mode === 'edit' ? updateElection : createElection;
  const mutationError = mutation.error?.message;

  const { register, handleSubmit, formState: { errors }, trigger, watch } = useForm({
    resolver: zodResolver(electionSchema),
    defaultValues: {
      title: '',
      type: '',
      academicSession: '',
      description: '',
      status: 'draft',
      nominationStartsAt: '',
      nominationEndsAt: '',
      campaignStartsAt: '',
      campaignEndsAt: '',
      votingStartsAt: '',
      votingEndsAt: '',
      timezone: 'Africa/Lagos',
      visibility: 'admin_only',
      resultVisibility: 'after_review',
      candidateApprovalRequired: true,
      maxSelectionsPerPosition: 1,
      rules: '',
      ...normalizedDefaults,
    },
  });

  const watchedValues = watch();

  const onSubmit = async (data) => {
    const election = await mutation.mutateAsync(data);
    setCreatedElection(election);
    onSuccess?.(election);
  };

  const handleNext = async () => {
    const isStepValid = await trigger(step === 1 ? ['title', 'type', 'academicSession', 'status', 'description'] : []);
    if (isStepValid) setStep(prev => prev + 1);
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="overflow-hidden rounded-lg border border-white/70 bg-white/78 shadow-sm shadow-slate-200/70 backdrop-blur-2xl">
        <div className="border-b border-slate-100/80 bg-white/55 p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/70">
                {mode === 'edit' ? 'Election settings' : 'Election setup'}
              </p>
              <h2 className="mt-2 text-xl font-black text-slate-950">
                {step === 1 ? 'Basic details' : 'Timeline configuration'}
              </h2>
            </div>
            <StatusBadge
              status={createdElection ? (mode === 'edit' ? 'Settings saved' : 'Draft created') : `Step ${step} of ${totalSteps}`}
              showDot={false}
            />
          </div>

          <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-200/80">
            <motion.div
              animate={{ width: `${(step / totalSteps) * 100}%` }}
              className="h-full rounded-full bg-[#0b2d63]"
              initial={false}
              transition={{ duration: 0.25 }}
            />
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="p-5 sm:p-6">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-5"
                >
                  <label className="block">
                    <span className="mb-2 block text-sm font-black text-slate-800">Election title</span>
                    <input
                      {...register('title')}
                      className={inputClassName}
                      placeholder="e.g. Student Council General Election 2026"
                    />
                    <FieldError message={errors.title?.message} />
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm font-black text-slate-800">Election type</span>
                    <select {...register('type')} className={cn(inputClassName, 'appearance-none')}>
                      <option value="">Select election type</option>
                      {electionTypes.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                    <FieldError message={errors.type?.message} />
                  </label>

                  <div className="grid gap-5 md:grid-cols-2">
                    <label className="block">
                      <span className="mb-2 block text-sm font-black text-slate-800">Academic session</span>
                      <input
                        {...register('academicSession')}
                        className={inputClassName}
                        placeholder="e.g. 2025/2026"
                      />
                      <FieldError message={errors.academicSession?.message} />
                    </label>

                    <label className="block">
                      <span className="mb-2 block text-sm font-black text-slate-800">Status</span>
                      <select {...register('status')} className={cn(inputClassName, 'appearance-none')}>
                        {electionStatuses.map((status) => (
                          <option key={status} value={status}>
                            {statusLabel(status)}
                          </option>
                        ))}
                      </select>
                      <FieldError message={errors.status?.message} />
                    </label>
                  </div>

                  <label className="block">
                    <span className="mb-2 block text-sm font-black text-slate-800">Description</span>
                    <textarea
                      {...register('description')}
                      rows={5}
                      className={cn(inputClassName, 'min-h-32 resize-none py-3 leading-6')}
                      placeholder="Describe the purpose, electorate, positions, and administrative rules for this election."
                    />
                    <FieldError message={errors.description?.message} />
                  </label>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.2 }}
                  className="grid gap-5 md:grid-cols-2"
                >
                  <label className="block">
                    <span className="mb-2 block text-sm font-black text-slate-800">Nomination starts</span>
                    <input type="datetime-local" {...register('nominationStartsAt')} className={inputClassName} />
                    <FieldError message={errors.nominationStartsAt?.message} />
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm font-black text-slate-800">Nomination ends</span>
                    <input type="datetime-local" {...register('nominationEndsAt')} className={inputClassName} />
                    <FieldError message={errors.nominationEndsAt?.message} />
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm font-black text-slate-800">Campaign starts</span>
                    <input type="datetime-local" {...register('campaignStartsAt')} className={inputClassName} />
                    <FieldError message={errors.campaignStartsAt?.message} />
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm font-black text-slate-800">Campaign ends</span>
                    <input type="datetime-local" {...register('campaignEndsAt')} className={inputClassName} />
                    <FieldError message={errors.campaignEndsAt?.message} />
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm font-black text-slate-800">Voting starts</span>
                    <input type="datetime-local" {...register('votingStartsAt')} className={inputClassName} />
                    <FieldError message={errors.votingStartsAt?.message} />
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm font-black text-slate-800">Voting ends</span>
                    <input type="datetime-local" {...register('votingEndsAt')} className={inputClassName} />
                    <FieldError message={errors.votingEndsAt?.message} />
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm font-black text-slate-800">Visibility</span>
                    <select {...register('visibility')} className={cn(inputClassName, 'appearance-none')}>
                      <option value="admin_only">Admin only</option>
                      <option value="published">Published</option>
                    </select>
                    <FieldError message={errors.visibility?.message} />
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm font-black text-slate-800">Results visibility</span>
                    <select {...register('resultVisibility')} className={cn(inputClassName, 'appearance-none')}>
                      <option value="after_review">After review</option>
                      <option value="manual">Manual publish</option>
                      <option value="immediate">Immediate</option>
                    </select>
                    <FieldError message={errors.resultVisibility?.message} />
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm font-black text-slate-800">Max selections per position</span>
                    <input type="number" min="1" max="10" {...register('maxSelectionsPerPosition')} className={inputClassName} />
                    <FieldError message={errors.maxSelectionsPerPosition?.message} />
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm font-black text-slate-800">Timezone</span>
                    <input {...register('timezone')} className={inputClassName} />
                    <FieldError message={errors.timezone?.message} />
                  </label>

                  <label className="block md:col-span-2">
                    <span className="mb-2 block text-sm font-black text-slate-800">Rules and notes</span>
                    <textarea
                      {...register('rules')}
                      rows={4}
                      className={cn(inputClassName, 'min-h-28 resize-none py-3 leading-6')}
                      placeholder="Add eligibility rules, ballot instructions, or administrative notes."
                    />
                    <FieldError message={errors.rules?.message} />
                  </label>

                  <label className="flex items-center gap-3 rounded-lg border border-blue-100 bg-blue-50/75 p-4 md:col-span-2">
                    <input type="checkbox" {...register('candidateApprovalRequired')} className="h-4 w-4 rounded border-slate-300 text-[#0b2d63]" />
                    <span className="text-sm font-bold text-slate-700">Require admin approval before candidates appear on this election.</span>
                  </label>
                </motion.div>
              )}
            </AnimatePresence>

            {mutationError && (
              <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-700">
                {mutationError}
              </div>
            )}

            <AnimatePresence>
              {createdElection && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm font-bold text-emerald-800"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5" />
                    {mode === 'edit' ? 'Election settings saved.' : 'Election draft created.'} Redirecting to Elections Hub...
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100/80 bg-white/55 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <AdminButton
              type="button"
              variant="secondary"
              icon={ChevronLeft}
              disabled={step === 1 || mutation.isPending}
              className="rounded-lg"
              onClick={() => setStep((current) => Math.max(1, current - 1))}
            >
              Previous
            </AdminButton>

            {step < totalSteps ? (
              <AdminButton type="button" icon={ChevronRight} className="rounded-lg" onClick={handleNext}>
                Continue
              </AdminButton>
            ) : (
              <AdminButton type="submit" className="rounded-lg" isLoading={mutation.isPending}>
                {mode === 'edit' ? 'Save Changes' : 'Create Election'}
              </AdminButton>
            )}
          </div>
        </form>
      </div>

      <aside className="relative overflow-hidden rounded-lg border border-white/70 bg-[#06152d] p-5 text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)]">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:44px_44px] opacity-35" />
        <div className="relative">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-100/60">
            {mode === 'edit' ? 'Settings summary' : 'Draft summary'}
          </p>
          <h3 className="mt-3 text-lg font-black">Election snapshot</h3>
        </div>
        <div className="relative mt-5 space-y-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-100/60">Title</p>
            <p className="mt-1 text-sm font-bold text-blue-50">{watchedValues.title || 'Untitled election'}</p>
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-100/60">Type</p>
            <p className="mt-1 text-sm font-bold text-blue-50">{watchedValues.type || 'Not selected'}</p>
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-100/60">Academic session</p>
            <p className="mt-1 text-sm font-bold text-blue-50">{watchedValues.academicSession || 'Not set'}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-white/10 bg-white/10 p-3">
              <p className="text-xs font-black text-blue-100/60">Voting starts</p>
              <p className="mt-1 text-xs font-bold text-white">{watchedValues.votingStartsAt || 'Pending'}</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/10 p-3">
              <p className="text-xs font-black text-blue-100/60">Voting ends</p>
              <p className="mt-1 text-xs font-bold text-white">{watchedValues.votingEndsAt || 'Pending'}</p>
            </div>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/10 p-4">
            <p className="text-sm font-black">{mode === 'edit' ? 'After saving' : 'Next after creation'}</p>
            <p className="mt-2 text-xs font-semibold leading-5 text-blue-50/76">
              Add positions, attach candidates, review eligibility, then publish the voting window when ready.
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
