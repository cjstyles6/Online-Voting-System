import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ArrowLeft, FilePlus2, ImagePlus, Save, Send } from 'lucide-react';
import { CandidateFormField } from '@/components/forms/candidate/CandidateFormField.jsx';
import { candidateApplicationSchema } from '@/components/forms/candidate/candidateApplicationSchema.js';
import { Alert } from '@/components/ui/Alert.jsx';
import { ROUTES } from '@/constants/routes.js';
import { useSubmitCandidateApplication } from '@/hooks/mutations/useSubmitCandidateApplication.js';
import { useCandidateApplicationOptions } from '@/hooks/queries/useCandidateApplication.js';

export function CandidateApplicationPage() {
  const [alert, setAlert] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const { data: applicationOptions, error: optionsError, isError: isOptionsError, isLoading: isOptionsLoading } =
    useCandidateApplicationOptions();
  const submitApplication = useSubmitCandidateApplication();
  const {
    formState: { errors, isSubmitting },
    getValues,
    handleSubmit,
    register,
    setValue,
    watch,
  } = useForm({
    defaultValues: {
      fullName: '',
      electionId: '',
      positionId: '',
      slogan: '',
      bio: '',
      manifesto: '',
      department: '',
      level: '',
      instagram: '',
      twitter: '',
      website: '',
    },
    resolver: zodResolver(candidateApplicationSchema),
  });

  const watchedValues = watch();
  const electionOptions = useMemo(
    () => (applicationOptions?.elections || []).map((election) => ({ label: election.label, value: election.id })),
    [applicationOptions?.elections],
  );
  const selectedElection = useMemo(
    () => (applicationOptions?.elections || []).find((election) => election.id === watchedValues.electionId),
    [applicationOptions?.elections, watchedValues.electionId],
  );
	  const positionOptions = useMemo(
	    () => (selectedElection?.positions || []).map((position) => ({ label: position.label, value: position.id })),
	    [selectedElection?.positions],
	  );
	  const selectedApplication = useMemo(
	    () => applicationOptions?.applicationsByElection?.[watchedValues.electionId] || null,
	    [applicationOptions?.applicationsByElection, watchedValues.electionId],
	  );
  const progress = useMemo(() => {
    const fields = ['fullName', 'electionId', 'positionId', 'slogan', 'bio', 'manifesto', 'department', 'level'];
    const completed = fields.filter((field) => String(watchedValues[field] || '').trim()).length;
    return Math.round((completed / fields.length) * 100);
  }, [watchedValues]);

  useEffect(() => {
    const profile = applicationOptions?.profile;

    if (!profile) {
      return;
    }

    if (!getValues('fullName')) {
      setValue('fullName', profile.fullName);
    }

    if (!getValues('department')) {
      setValue('department', profile.department);
    }

    if (!getValues('level')) {
      setValue('level', profile.level);
    }
  }, [applicationOptions?.profile, getValues, setValue]);

  useEffect(() => {
    if (!watchedValues.positionId || positionOptions.some((position) => position.value === watchedValues.positionId)) {
      return;
    }

    setValue('positionId', '');
  }, [positionOptions, setValue, watchedValues.positionId]);

  function handleImageChange(event) {
    const file = event.target.files?.[0];

	    if (!file) {
	      setImageFile(null);
	      setPreviewUrl('');
	      return;
	    }
	
	    setImageFile(file);
	    setPreviewUrl(URL.createObjectURL(file));
	  }

  async function onSubmit(values) {
    setAlert(null);

    try {
	      const candidate = await submitApplication.mutateAsync({ ...values, imageFile });
	      setAlert({
        type: 'success',
        title: 'Application submitted',
        message: `Your candidate application was submitted for review (${candidate.status}).`,
      });
    } catch (error) {
      setAlert({
        type: 'error',
        title: 'Application not submitted',
        message: error?.message || 'Unable to submit your candidate application.',
      });
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <Link
        className="mb-5 inline-flex min-h-11 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:text-[#0b2d63]"
        to={ROUTES.student.candidates}
      >
        <ArrowLeft size={17} />
        Back to candidates
      </Link>

      <section className="overflow-hidden rounded-3xl bg-[#071832] p-6 text-white shadow-[0_30px_100px_rgba(11,45,99,0.24)] sm:p-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/10 px-3 py-2 text-xs font-black uppercase tracking-[0.16em] text-cyan-100">
          <FilePlus2 size={15} />
          Candidate application
        </span>
        <h1 className="mt-5 text-3xl font-black leading-tight sm:text-5xl">Apply as a Candidate</h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-blue-50/76 sm:text-base">
          Prepare your profile, manifesto, campaign promise, and image for administrative review.
          Verified applications are submitted directly to the election review queue.
        </p>
        <div className="mt-6 max-w-xl">
          <div className="flex items-center justify-between text-xs font-bold text-blue-50/80">
            <span>Application progress</span>
            <span>{progress}%</span>
          </div>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/12">
            <div className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-white" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </section>

      <form className="mt-6 grid gap-6 xl:grid-cols-[1fr_0.7fr]" onSubmit={handleSubmit(onSubmit)}>
        <section className="rounded-2xl border border-white/80 bg-white/86 p-5 shadow-[0_18px_55px_rgba(15,23,42,0.08)] backdrop-blur-xl">
          <Alert {...alert} />
          {isOptionsError ? (
            <div className="mt-4">
              <Alert
                message={optionsError?.message || 'Unable to load election and position options.'}
                title="Application options unavailable"
                type="error"
              />
            </div>
          ) : null}
          {!isOptionsLoading && applicationOptions && !applicationOptions.isVerified ? (
            <div className="mt-4">
              <Alert
                message="Your student verification must be approved before you can apply as a candidate."
                title="Verification required"
                type="warning"
              />
            </div>
          ) : null}
	          {!isOptionsLoading && applicationOptions?.isVerified && !applicationOptions.elections.length ? (
	            <div className="mt-4">
	              <Alert
	                message="There are no scheduled or active elections accepting candidate applications right now."
	                title="No application windows"
	                type="info"
	              />
	            </div>
	          ) : null}
	          {!isOptionsLoading && applicationOptions?.hasApprovedCandidateApplication ? (
	            <div className="mt-4">
	              <Alert
	                message={
	                  applicationOptions.hasCandidateAccess
	                    ? 'Your candidate role is active. You can use the candidate workspace.'
	                    : 'You have an approved candidate application. Candidate dashboard access is ready once your candidate role is activated.'
	                }
	                title="Candidate access ready"
	                type="success"
	              />
	            </div>
	          ) : null}
	          {selectedApplication ? (
	            <div className="mt-4">
	              <Alert
	                message={`You already applied for this election. Current status: ${selectedApplication.statusLabel}.`}
	                title="Application already submitted"
	                type="info"
	              />
	            </div>
	          ) : null}

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <CandidateFormField error={errors.fullName} label="Full name" name="fullName" register={register} />
            <CandidateFormField
              as="select"
              error={errors.electionId}
              label="Election"
              name="electionId"
              options={electionOptions}
              register={register}
            />
            <CandidateFormField
              as="select"
              error={errors.positionId}
              label="Position"
              name="positionId"
              options={positionOptions}
              register={register}
            />
            <CandidateFormField error={errors.department} label="Department" name="department" register={register} />
            <CandidateFormField error={errors.level} label="Level" name="level" placeholder="400 Level" register={register} />
            <div className="sm:col-span-2">
              <CandidateFormField
                error={errors.slogan}
                label="Campaign slogan"
                name="slogan"
                placeholder="A concise promise voters can remember"
                register={register}
              />
            </div>
            <div className="sm:col-span-2">
              <CandidateFormField
                as="textarea"
                error={errors.bio}
                label="Bio"
                name="bio"
                placeholder="Introduce yourself and your leadership experience"
                register={register}
              />
            </div>
            <div className="sm:col-span-2">
              <CandidateFormField
                as="textarea"
                error={errors.manifesto}
                label="Manifesto"
                name="manifesto"
                placeholder="Describe your campaign plans and promises"
                register={register}
                rows={6}
              />
            </div>
          </div>
        </section>

        <aside className="grid gap-6">
          <section className="rounded-2xl border border-white/80 bg-white/86 p-5 shadow-[0_18px_55px_rgba(15,23,42,0.08)] backdrop-blur-xl">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/60">Campaign image</p>
            <label className="mt-4 flex min-h-56 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-center transition hover:border-blue-300 hover:bg-blue-50/40">
              {previewUrl ? (
                <img alt="Campaign preview" className="h-full max-h-72 w-full object-cover" src={previewUrl} />
              ) : (
                <span className="p-6">
                  <ImagePlus className="mx-auto text-[#0b2d63]" size={30} />
                  <span className="mt-3 block text-sm font-black text-slate-800">Upload campaign image</span>
	                  <span className="mt-1 block text-xs text-slate-500">Stored if candidate image storage is available</span>
                </span>
              )}
              <input accept="image/*" className="sr-only" onChange={handleImageChange} type="file" />
            </label>
          </section>

          <section className="rounded-2xl border border-white/80 bg-white/86 p-5 shadow-[0_18px_55px_rgba(15,23,42,0.08)] backdrop-blur-xl">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/60">Social links</p>
            <div className="mt-4 grid gap-4">
              <CandidateFormField error={errors.instagram} label="Instagram" name="instagram" placeholder="@handle" register={register} />
              <CandidateFormField error={errors.twitter} label="X / Twitter" name="twitter" placeholder="@handle" register={register} />
              <CandidateFormField error={errors.website} label="Website" name="website" placeholder="https://..." register={register} />
            </div>
          </section>

	          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
	            <button
	              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-black text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:text-[#0b2d63]"
	              onClick={() =>
	                setAlert({
	                  type: 'info',
	                  title: 'Draft not saved',
	                  message: 'Draft saving is not connected yet. Submit Application sends your application for review.',
	                })
	              }
	              type="button"
	            >
	              <Save size={18} />
	              Save Draft
	            </button>
	            <button
	              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#0b2d63] px-5 py-3 text-sm font-black text-white shadow-lg shadow-blue-950/15 transition hover:-translate-y-0.5 hover:bg-[#103b7a] disabled:opacity-70"
	              disabled={
	                isSubmitting ||
	                submitApplication.isPending ||
	                isOptionsLoading ||
	                Boolean(selectedApplication) ||
	                !applicationOptions?.isVerified ||
	                !applicationOptions?.elections?.length
              }
              type="submit"
            >
              <Send size={18} />
              {isSubmitting || submitApplication.isPending ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
