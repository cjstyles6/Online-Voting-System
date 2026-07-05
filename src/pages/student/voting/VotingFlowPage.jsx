import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import gsap from 'gsap';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Alert } from '@/components/ui/Alert.jsx';
import { ROUTES } from '@/constants/routes';
import { useSubmitVote } from '@/hooks/mutations/useSubmitVote.js';
import { useVotingFlow } from '@/hooks/queries/useVoting.js';

function getInitials(name) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function ProgressRail({ currentStepIndex, isReviewMode, positions }) {
  const current = isReviewMode ? positions.length + 1 : currentStepIndex + 1;
  const total = positions.length + 1;
  const percent = Math.round((current / total) * 100);

  return (
    <section className="vote-flow-reveal rounded-lg border border-white/70 bg-white/88 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
            Voting progress
          </p>
          <h2 className="mt-1 text-xl font-black text-slate-950">
            {isReviewMode ? 'Review and submit' : positions[currentStepIndex]?.title}
          </h2>
        </div>
        <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-black uppercase tracking-[0.12em] text-slate-500">
          Step {current} of {total}
        </span>
      </div>

      <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
        <motion.div
          className="h-full rounded-full bg-[#071832]"
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
        />
      </div>

      <div className="mt-5 grid gap-2 sm:grid-cols-4">
        {positions.map((position, index) => {
          const state =
            index < currentStepIndex || isReviewMode
              ? 'complete'
              : index === currentStepIndex
                ? 'active'
                : 'pending';

          return (
            <div
              className={`rounded-lg border px-3 py-3 ${
                state === 'active'
                  ? 'border-[#071832] bg-[#071832] text-white'
                  : state === 'complete'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-slate-200 bg-white text-slate-500'
              }`}
              key={position.id}
            >
              <p className="truncate text-xs font-black uppercase tracking-[0.12em]">
                {position.title}
              </p>
            </div>
          );
        })}
        <div
          className={`rounded-lg border px-3 py-3 ${
            isReviewMode ? 'border-[#071832] bg-[#071832] text-white' : 'border-slate-200 bg-white text-slate-500'
          }`}
        >
          <p className="truncate text-xs font-black uppercase tracking-[0.12em]">Review</p>
        </div>
      </div>
    </section>
  );
}

function CandidateOption({ candidate, disabled = false, isSelected, onSelect }) {
  return (
    <button
      className={`rounded-lg border p-5 text-left transition hover:-translate-y-0.5 ${
        isSelected
          ? 'border-[#071832] bg-[#071832] text-white shadow-[0_22px_60px_rgba(7,24,50,0.22)]'
          : disabled
            ? 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400'
            : 'border-slate-200 bg-white text-slate-900 hover:border-blue-200'
      }`}
      disabled={disabled}
      onClick={() => onSelect(candidate.id)}
      type="button"
    >
      <div className="flex items-start gap-4">
        <span
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-lg text-lg font-black ${
            isSelected ? 'bg-white text-[#071832]' : 'bg-[#071832] text-white'
          }`}
        >
          {getInitials(candidate.name)}
        </span>
        <div className="min-w-0">
          <p className="text-lg font-black">{candidate.name}</p>
          <p className={`mt-1 text-sm font-semibold ${isSelected ? 'text-blue-50/70' : 'text-slate-500'}`}>
            {candidate.course}
          </p>
        </div>
      </div>
      <p className={`mt-5 text-sm leading-6 ${isSelected ? 'text-blue-50/82' : 'text-slate-500'}`}>
        {candidate.manifesto}
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        {candidate.experience.map((item) => (
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-black uppercase tracking-[0.1em] ${
              isSelected ? 'bg-white/12 text-blue-50' : 'bg-slate-100 text-slate-500'
            }`}
            key={item}
          >
            {item}
          </span>
        ))}
      </div>
    </button>
  );
}

export function VotingFlowPage() {
  const { electionId, positionId } = useParams();
  const navigate = useNavigate();
  const rootRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const { data: votingData, error, isError, isLoading } = useVotingFlow(electionId);
  const submitVote = useSubmitVote();
  const [alert, setAlert] = useState(null);

  const election = votingData?.election;
  const positions = votingData?.positions || [];
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [selections, setSelections] = useState({});
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);

  const currentPosition = positions[currentStepIndex];
  const candidatesForPosition = currentPosition ? votingData?.candidates?.[currentPosition.id] ?? [] : [];
  const reviewPositions = positionId && currentPosition ? [currentPosition] : positions;
  const selectedCount = useMemo(
    () => positions.filter((position) => position.alreadyVoted || selections[position.id]).length,
    [positions, selections],
  );
  const canContinue = Boolean(currentPosition?.alreadyVoted || selections[currentPosition?.id]);

  useEffect(() => {
    if (!isLoading && !election && !isError) {
      navigate(ROUTES.student.vote);
    }
  }, [election, isError, isLoading, navigate]);

  useEffect(() => {
    if (!positions.length) {
      return;
    }

    const hydratedSelections = positions.reduce((nextSelections, position) => {
      if (position.votedCandidateId) {
        return { ...nextSelections, [position.id]: position.votedCandidateId };
      }

      return nextSelections;
    }, {});

    setSelections((current) => ({ ...hydratedSelections, ...current }));
  }, [positions]);

  useEffect(() => {
    if (!positionId || !positions.length) {
      return;
    }

    const positionIndex = positions.findIndex((position) => position.id === positionId);

    if (positionIndex >= 0) {
      setCurrentStepIndex(positionIndex);
    }
  }, [positionId, positions]);

  useEffect(() => {
    if (reduceMotion || !rootRef.current) {
      return undefined;
    }

    const context = gsap.context(() => {
      gsap.fromTo(
        '.vote-flow-reveal',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.68, ease: 'power3.out', stagger: 0.045 },
      );
    }, rootRef);

    return () => context.revert();
  }, [reduceMotion]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="h-11 w-52 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-80 animate-pulse rounded-lg border border-white/70 bg-white/75" />
        <div className="h-36 animate-pulse rounded-lg border border-white/70 bg-white/75" />
        <div className="h-96 animate-pulse rounded-lg border border-white/70 bg-white/75" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <Link
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:text-[#0b2d63]"
          to={ROUTES.student.vote}
        >
          <ArrowLeft size={17} strokeWidth={2.4} />
          Back to voting center
        </Link>
        <Alert
          message={error?.message || 'Unable to load this ballot from Supabase.'}
          title="Ballot unavailable"
          type="error"
        />
      </div>
    );
  }

  if (!election) {
    return null;
  }

  if (!positions.length) {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <Link
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:text-[#0b2d63]"
          to={ROUTES.student.vote}
        >
          <ArrowLeft size={17} strokeWidth={2.4} />
          Back to voting center
        </Link>
        <Alert
          message="This election does not have any active positions available for voting."
          title="No ballot positions"
          type="info"
        />
      </div>
    );
  }

  if (positionId && !positions.some((position) => position.id === positionId)) {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <Link
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:text-[#0b2d63]"
          to={ROUTES.student.voteElection(electionId)}
        >
          <ArrowLeft size={17} strokeWidth={2.4} />
          Back to ballot
        </Link>
        <Alert
          message="The selected position does not belong to this election."
          title="Position unavailable"
          type="error"
        />
      </div>
    );
  }

  const handleSelectCandidate = (candidateId) => {
    if (currentPosition?.alreadyVoted) {
      return;
    }

    setAlert(null);
    setSelections((current) => ({
      ...current,
      [currentPosition.id]: candidateId,
    }));
  };

  const handleNext = () => {
    if (!canContinue) {
      setAlert({
        type: 'warning',
        title: 'Select a candidate',
        message: 'Choose one approved candidate for this position before continuing.',
      });
      return;
    }

    setAlert(null);

    if (positionId) {
      setIsReviewMode(true);
      return;
    }

    if (currentStepIndex < positions.length - 1) {
      setCurrentStepIndex((current) => current + 1);
      return;
    }

    setIsReviewMode(true);
  };

  const handleBack = () => {
    if (isReviewMode) {
      setIsReviewMode(false);
      return;
    }

    if (currentStepIndex > 0) {
      setCurrentStepIndex((current) => current - 1);
      return;
    }

    navigate(ROUTES.student.vote);
  };

  const handleSubmit = async () => {
    if (!isConfirmed || submitVote.isPending) {
      return;
    }

    const pendingVotes = reviewPositions
      .filter((position) => !position.alreadyVoted && selections[position.id])
      .map((position) => ({
        candidateId: selections[position.id],
        electionId,
        positionId: position.id,
      }));

    if (!pendingVotes.length) {
      navigate(ROUTES.student.voteSuccess, {
        state: {
          electionTitle: election.title,
          message: 'All selected positions were already completed.',
        },
      });
      return;
    }

    try {
      const receipts = [];

      for (const vote of pendingVotes) {
        const receipt = await submitVote.mutateAsync(vote);
        receipts.push(receipt);
      }

      navigate(ROUTES.student.voteSuccess, {
        state: {
          electionTitle: election.title,
          receiptHash: receipts.at(-1)?.receipt_hash,
          receipts,
        },
      });
    } catch (error) {
      setAlert({
        type: 'error',
        title: 'Vote not submitted',
        message: error?.message || 'Unable to submit your vote.',
      });
    }
  };

  const renderSelectionStep = () => (
    <motion.div
      animate={{ opacity: 1, x: 0 }}
      className="space-y-6"
      exit={{ opacity: 0, x: -18 }}
      initial={{ opacity: 0, x: 18 }}
      key={`step-${currentStepIndex}`}
      transition={{ duration: reduceMotion ? 0 : 0.28 }}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
            Position ballot
          </p>
          <h2 className="mt-2 text-2xl font-black text-slate-950">{currentPosition.title}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">{currentPosition.description}</p>
          {currentPosition.alreadyVoted ? (
            <p className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-700">
              Completed: you already voted for {currentPosition.votedCandidateName || 'this position'}.
            </p>
          ) : null}
        </div>
        <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-black uppercase tracking-[0.12em] text-slate-500">
          Select {currentPosition.maxSelections}
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {candidatesForPosition.length ? (
          candidatesForPosition.map((candidate) => (
            <CandidateOption
              candidate={candidate}
              disabled={currentPosition.alreadyVoted || !votingData?.isVerified || !votingData?.isActive}
              isSelected={selections[currentPosition.id] === candidate.id}
              key={candidate.id}
              onSelect={handleSelectCandidate}
            />
          ))
        ) : (
          <div className="col-span-full rounded-lg border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm font-semibold text-slate-500">
            No candidates are available for this position.
          </div>
        )}
      </div>
    </motion.div>
  );

  const renderReviewStep = () => (
    <motion.div
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-6"
      initial={{ opacity: 0, scale: 0.98 }}
      key="review-step"
      transition={{ duration: reduceMotion ? 0 : 0.28 }}
    >
      <div>
        <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
          Final review
        </p>
        <h2 className="mt-2 text-2xl font-black text-slate-950">Confirm your selections</h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Verify every position before submitting. The final submission is recorded in Supabase
          and cannot be changed.
        </p>
      </div>

      <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
        {reviewPositions.map((position) => {
          const selectedCandidateId = selections[position.id];
          const candidate = selectedCandidateId
            ? votingData?.candidates?.[position.id]?.find((item) => item.id === selectedCandidateId)
            : null;

          return (
            <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between" key={position.id}>
              <div>
                <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-400">
                  {position.title}
                </p>
                {candidate ? (
                  <div className="mt-3 flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#071832] text-sm font-black text-white">
                      {getInitials(candidate.name)}
                    </span>
                    <div>
                      <p className="font-black text-slate-900">{candidate.name}</p>
                      <p className="text-xs font-bold text-slate-500">{candidate.course}</p>
                    </div>
                  </div>
                ) : (
                  <p className="mt-2 text-sm font-semibold text-slate-400">Abstained</p>
                )}
              </div>
              <button
                className="text-left text-sm font-black text-[#0b2d63] transition hover:text-blue-700 disabled:cursor-not-allowed disabled:text-slate-400 sm:text-right"
                disabled={position.alreadyVoted}
                onClick={() => {
                  setIsReviewMode(false);
                  setCurrentStepIndex(positions.findIndex((item) => item.id === position.id));
                }}
                type="button"
              >
                {position.alreadyVoted ? 'Completed' : 'Change'}
              </button>
            </div>
          );
        })}
      </div>

      <label className="flex cursor-pointer gap-4 rounded-lg border border-amber-200 bg-amber-50 p-4">
        <input
          checked={isConfirmed}
          className="mt-1 h-5 w-5 rounded border-amber-300 text-amber-600 focus:ring-amber-500"
          onChange={(event) => setIsConfirmed(event.target.checked)}
          type="checkbox"
        />
        <span>
          <span className="block text-sm font-black text-amber-900">Final submission</span>
          <span className="mt-1 block text-sm leading-6 text-amber-800">
            I confirm that these selections are final and ready to be recorded.
          </span>
        </span>
      </label>
    </motion.div>
  );

  return (
    <div ref={rootRef} className="mx-auto max-w-7xl space-y-6">
      <Link
        className="vote-flow-reveal inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:text-[#0b2d63]"
        to={ROUTES.student.vote}
      >
        <ArrowLeft size={17} strokeWidth={2.4} />
        Back to voting center
      </Link>

      <section className="vote-flow-reveal overflow-hidden rounded-lg border border-[#0b2d63]/12 bg-[#071832] text-white shadow-[0_30px_100px_rgba(8,29,63,0.24)]">
        <div className="grid lg:grid-cols-[1.35fr_0.75fr]">
          <div className="relative p-6 sm:p-8 lg:p-10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(56,189,248,0.22),transparent_30%),linear-gradient(135deg,rgba(255,255,255,0.11),transparent_38%)]" />
            <div className="relative">
              <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-blue-100">
                Live ballot
              </span>
              <h1 className="mt-5 max-w-3xl text-3xl font-black leading-tight tracking-normal sm:text-5xl">
                {election.title}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-blue-50/78 sm:text-base">
                Move through each position, choose one candidate, then review and submit securely.
              </p>
            </div>
          </div>

          <div className="border-t border-white/10 bg-white/[0.07] p-6 backdrop-blur-2xl sm:p-8 lg:border-l lg:border-t-0">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-100/72">
              Ballot status
            </p>
            <h2 className="mt-3 text-2xl font-black leading-tight">{selectedCount} selections made</h2>
            <p className="mt-3 text-sm leading-6 text-blue-50/70">
              {positions.length - selectedCount} positions remain before final review.
            </p>
            <div className="mt-7 grid grid-cols-2 gap-3">
              <div className="border-t border-white/14 pt-4">
                <p className="text-2xl font-black">{positions.length}</p>
                <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-100/65">
                  Positions
                </p>
              </div>
              <div className="border-t border-white/14 pt-4">
                <p className="text-2xl font-black">{selectedCount}</p>
                <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-100/65">
                  Selected
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ProgressRail currentStepIndex={currentStepIndex} isReviewMode={isReviewMode} positions={positions} />

      {alert ? <Alert {...alert} /> : null}
      {!votingData?.isVerified ? (
        <Alert
          message="Your student verification must be approved before you can cast a vote."
          title="Verification required"
          type="warning"
        />
      ) : null}
      {votingData?.isVerified && !votingData?.isActive ? (
        <Alert
          message="This election is not currently inside its active voting window."
          title="Election not open"
          type="warning"
        />
      ) : null}

      <section className="vote-flow-reveal rounded-lg border border-white/70 bg-white/88 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:p-6 lg:p-8">
        <AnimatePresence mode="wait">
          {isReviewMode ? renderReviewStep() : renderSelectionStep()}
        </AnimatePresence>

        <div className="mt-8 flex flex-col gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <button
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-black text-slate-600 transition hover:border-blue-200 hover:text-[#0b2d63]"
            onClick={handleBack}
            type="button"
          >
            <ArrowLeft size={16} strokeWidth={2.4} />
            {isReviewMode ? 'Back to Editing' : currentStepIndex === 0 ? 'Cancel' : 'Previous Position'}
          </button>

          {isReviewMode ? (
            <button
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#071832] px-6 py-2.5 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-[#0b2d63] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
              disabled={!isConfirmed || submitVote.isPending || !votingData?.isVerified || !votingData?.isActive}
              onClick={handleSubmit}
              type="button"
            >
              {submitVote.isPending ? 'Submitting...' : 'Submit Vote Securely'}
            </button>
          ) : (
            <button
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#071832] px-6 py-2.5 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-[#0b2d63] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
              disabled={!canContinue || !votingData?.isVerified || !votingData?.isActive}
              onClick={handleNext}
              type="button"
            >
              {currentStepIndex === positions.length - 1 ? 'Review Vote' : 'Next Position'}
              <ArrowRight size={16} strokeWidth={2.4} />
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
