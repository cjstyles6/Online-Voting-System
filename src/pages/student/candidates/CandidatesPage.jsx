import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, LayoutGrid, List, Search } from 'lucide-react';
import { Alert } from '@/components/ui/Alert.jsx';
import { ROUTES } from '@/constants/routes.js';
import { useCandidates } from '@/hooks/queries/useCandidates.js';

function groupByPosition(candidates) {
  return candidates.reduce((groups, candidate) => {
    const current = groups[candidate.position] || [];
    return { ...groups, [candidate.position]: [...current, candidate] };
  }, {});
}

function CandidateMetric({ label, value }) {
  return (
    <div className="border-t border-white/14 pt-4">
      <p className="text-2xl font-black">{value}</p>
      <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-100/65">
        {label}
      </p>
    </div>
  );
}

function ViewToggle({ setViewMode, viewMode }) {
  return (
    <div className="grid grid-cols-2 gap-1 rounded-lg border border-slate-200 bg-white p-1">
      <button
        aria-label="Grid view"
        className={`flex h-10 items-center justify-center rounded-md transition ${
          viewMode === 'grid' ? 'bg-[#071832] text-white' : 'text-slate-500 hover:bg-slate-50'
        }`}
        onClick={() => setViewMode('grid')}
        type="button"
      >
        <LayoutGrid size={17} />
      </button>
      <button
        aria-label="List view"
        className={`flex h-10 items-center justify-center rounded-md transition ${
          viewMode === 'list' ? 'bg-[#071832] text-white' : 'text-slate-500 hover:bg-slate-50'
        }`}
        onClick={() => setViewMode('list')}
        type="button"
      >
        <List size={17} />
      </button>
    </div>
  );
}

function CandidateCard({ candidate, reduceMotion, viewMode }) {
  const isList = viewMode === 'list';

  return (
    <motion.article
      layout
      className={`candidate-reveal overflow-hidden rounded-lg border border-white/70 bg-white/88 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:shadow-[0_26px_80px_rgba(15,23,42,0.12)] ${
        isList ? 'p-5' : 'p-5 sm:p-6'
      }`}
      transition={{ duration: reduceMotion ? 0 : 0.22 }}
    >
      <div className={isList ? 'grid gap-5 lg:grid-cols-[auto_1fr_190px]' : 'space-y-5'}>
        <div className="flex items-center gap-4">
          {candidate.imageUrl ? (
            <img
              alt={candidate.fullName}
              className="h-16 w-16 shrink-0 rounded-lg object-cover shadow-lg shadow-blue-950/15"
              src={candidate.imageUrl}
            />
          ) : (
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-[#071832] text-lg font-black text-white shadow-lg shadow-blue-950/15">
              {candidate.initials}
            </span>
          )}
          <div className="min-w-0">
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-black uppercase tracking-[0.12em] text-emerald-700">
              Approved
            </span>
            <h3 className="mt-3 truncate text-xl font-black text-slate-950">{candidate.fullName}</h3>
            <p className="mt-1 text-sm font-bold text-[#0b2d63]">{candidate.position}</p>
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold leading-6 text-slate-600">"{candidate.slogan}"</p>
	          <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-500">{candidate.manifestoPreview}</p>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
              <p className="text-xs font-black uppercase tracking-[0.12em] text-slate-400">
                Department
              </p>
              <p className="mt-2 text-sm font-black text-slate-950">{candidate.department}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
              <p className="text-xs font-black uppercase tracking-[0.12em] text-slate-400">
                Level
              </p>
              <p className="mt-2 text-sm font-black text-slate-950">{candidate.level}</p>
            </div>
	            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
	              <p className="text-xs font-black uppercase tracking-[0.12em] text-slate-400">
	                Election
	              </p>
	              <p className="mt-2 text-sm font-black text-slate-950">{candidate.electionTitle}</p>
	            </div>
	          </div>
        </div>

        <div className={isList ? 'flex flex-col justify-between gap-4' : ''}>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.12em] text-slate-400">
              Election
            </p>
            <p className="mt-2 text-sm font-bold leading-5 text-slate-700">{candidate.electionTitle}</p>
          </div>
          <Link
            className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#071832] px-4 py-2.5 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-[#0b2d63] lg:mt-0"
            to={ROUTES.student.candidateDetails(candidate.id)}
          >
            View Profile
            <ArrowRight size={16} strokeWidth={2.4} />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

function CandidateSkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {[0, 1, 2].map((item) => (
        <div
          className="h-80 animate-pulse rounded-lg border border-white/70 bg-white/75 shadow-[0_20px_70px_rgba(15,23,42,0.06)]"
          key={item}
        />
      ))}
    </div>
  );
}

export function CandidatesPage() {
  const rootRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const { data, error, isError, isLoading } = useCandidates();
  const [viewMode, setViewMode] = useState('grid');
  const [filters, setFilters] = useState({
	    search: '',
	    election: 'All elections',
	    position: 'All positions',
	    department: 'All departments',
	  });

  const approvedCandidates = data?.candidates || [];
  const candidatePositions = useMemo(
    () => ['All positions', ...(data?.filters?.positions || [])],
    [data?.filters?.positions],
  );
	  const candidateDepartments = useMemo(
	    () => ['All departments', ...(data?.filters?.departments || [])],
	    [data?.filters?.departments],
	  );
	  const candidateElections = useMemo(
	    () => ['All elections', ...(data?.filters?.elections || [])],
	    [data?.filters?.elections],
	  );

  const filteredCandidates = useMemo(() => {
    const search = filters.search.toLowerCase().trim();

    return approvedCandidates.filter((candidate) => {
      const matchesSearch =
        !search ||
        candidate.fullName.toLowerCase().includes(search) ||
        candidate.slogan.toLowerCase().includes(search) ||
        candidate.position.toLowerCase().includes(search) ||
        candidate.department.toLowerCase().includes(search) ||
	        candidate.electionTitle.toLowerCase().includes(search) ||
	        candidate.manifesto.toLowerCase().includes(search);
	      const matchesElection = filters.election === 'All elections' || candidate.electionTitle === filters.election;
	      const matchesPosition = filters.position === 'All positions' || candidate.position === filters.position;
	      const matchesDepartment =
	        filters.department === 'All departments' || candidate.department === filters.department;
	
	      return matchesSearch && matchesElection && matchesPosition && matchesDepartment;
	    });
	  }, [approvedCandidates, filters]);

  const groupedCandidates = useMemo(() => groupByPosition(filteredCandidates), [filteredCandidates]);
  const featuredCandidate = approvedCandidates[0];
  const positionCount = useMemo(
    () => new Set(approvedCandidates.map((candidate) => candidate.position)).size,
    [approvedCandidates],
  );

  useEffect(() => {
    if (reduceMotion || !rootRef.current) {
      return undefined;
    }

    const context = gsap.context(() => {
      gsap.fromTo(
        '.candidate-reveal',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.68, ease: 'power3.out', stagger: 0.045 },
      );
    }, rootRef);

    return () => context.revert();
  }, [filteredCandidates.length, reduceMotion]);

  return (
    <div ref={rootRef} className="mx-auto max-w-7xl space-y-6">
      <section className="candidate-reveal overflow-hidden rounded-lg border border-[#0b2d63]/12 bg-[#071832] text-white shadow-[0_30px_100px_rgba(8,29,63,0.24)]">
        <div className="grid lg:grid-cols-[1.35fr_0.75fr]">
          <div className="relative p-6 sm:p-8 lg:p-10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(56,189,248,0.22),transparent_30%),linear-gradient(135deg,rgba(255,255,255,0.11),transparent_38%)]" />
            <div className="relative">
              <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-blue-100">
                Candidate directory
              </span>
              <h1 className="mt-5 max-w-3xl text-3xl font-black leading-tight tracking-normal sm:text-5xl">
                Compare approved candidates before you cast a vote.
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-blue-50/78 sm:text-base">
                Browse campaign messages, manifestos, departments, and contested positions in a
                cleaner student voting workspace.
              </p>

              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                <CandidateMetric label="Approved" value={approvedCandidates.length} />
                <CandidateMetric label="Positions" value={positionCount} />
	                <CandidateMetric label="Elections" value={new Set(approvedCandidates.map((candidate) => candidate.electionTitle)).size} />
              </div>
            </div>
          </div>

          {featuredCandidate ? (
            <motion.div
              className="border-t border-white/10 bg-white/[0.07] p-6 backdrop-blur-2xl sm:p-8 lg:border-l lg:border-t-0"
              animate={reduceMotion ? undefined : { backgroundPosition: ['0% 0%', '100% 100%'] }}
              transition={{ duration: 11, repeat: Infinity, repeatType: 'mirror', ease: 'linear' }}
              style={{
                backgroundImage:
                  'linear-gradient(135deg, rgba(255,255,255,0.13), rgba(255,255,255,0.04), rgba(14,165,233,0.12))',
                backgroundSize: '180% 180%',
              }}
            >
              <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-100/72">
                Featured profile
              </p>
              <div className="mt-5 flex items-center gap-4">
                {featuredCandidate.imageUrl ? (
                  <img
                    alt={featuredCandidate.fullName}
                    className="h-16 w-16 rounded-lg object-cover"
                    src={featuredCandidate.imageUrl}
                  />
                ) : (
                  <span className="flex h-16 w-16 items-center justify-center rounded-lg bg-white text-xl font-black text-[#071832]">
                    {featuredCandidate.initials}
                  </span>
                )}
                <div>
                  <h2 className="text-2xl font-black leading-tight">{featuredCandidate.fullName}</h2>
                  <p className="mt-1 text-sm font-bold text-blue-50/70">{featuredCandidate.position}</p>
                </div>
              </div>
	              <p className="mt-5 text-sm font-semibold leading-6 text-blue-50/82">
	                "{featuredCandidate.slogan}"
	              </p>
	              <p className="mt-4 line-clamp-4 text-sm leading-6 text-blue-50/72">
	                {featuredCandidate.manifestoPreview}
	              </p>
	              <Link
                className="mt-7 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-black text-[#071832] transition hover:-translate-y-0.5 hover:bg-blue-50"
                to={ROUTES.student.candidateDetails(featuredCandidate.id)}
              >
                Open Profile
                <ArrowRight size={16} strokeWidth={2.4} />
              </Link>
            </motion.div>
          ) : null}
        </div>
      </section>

      <section className="candidate-reveal rounded-lg border border-white/70 bg-white/88 p-4 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl">
        {isError ? (
          <div className="mb-4">
            <Alert
              message={error?.message || 'Unable to load approved candidates from Supabase.'}
              title="Candidates unavailable"
              type="error"
            />
          </div>
        ) : null}

	        <div className="grid gap-3 lg:grid-cols-[1.45fr_0.9fr_0.9fr_0.9fr_auto]">
          <label className="flex min-h-11 items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 text-slate-500">
            <Search size={17} />
            <input
              className="w-full bg-transparent text-sm font-semibold text-slate-800 outline-none placeholder:text-slate-400"
              onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))}
              placeholder="Search candidates, manifestos, positions"
              value={filters.search}
            />
          </label>

	          <select
	            className="min-h-11 rounded-lg border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 outline-none"
	            onChange={(event) => setFilters((current) => ({ ...current, election: event.target.value }))}
	            value={filters.election}
	          >
	            {candidateElections.map((election) => (
	              <option key={election} value={election}>
	                {election}
	              </option>
	            ))}
	          </select>

	          <select
	            className="min-h-11 rounded-lg border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 outline-none"
	            onChange={(event) => setFilters((current) => ({ ...current, position: event.target.value }))}
	            value={filters.position}
          >
            {candidatePositions.map((position) => (
              <option key={position} value={position}>
                {position}
              </option>
            ))}
          </select>

          <select
            className="min-h-11 rounded-lg border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 outline-none"
            onChange={(event) => setFilters((current) => ({ ...current, department: event.target.value }))}
            value={filters.department}
          >
            {candidateDepartments.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>

          <ViewToggle setViewMode={setViewMode} viewMode={viewMode} />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
          <p className="text-sm font-bold text-slate-500">
            Showing <span className="text-slate-950">{filteredCandidates.length}</span> approved
            candidate profiles
          </p>
          <Link
            className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[#071832] px-4 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-[#0b2d63]"
            to={ROUTES.student.applyCandidate}
          >
            Apply as Candidate
          </Link>
        </div>
      </section>

      <section>
        {isLoading ? (
          <CandidateSkeleton />
        ) : filteredCandidates.length ? (
          <div className="space-y-8">
            {Object.entries(groupedCandidates).map(([position, candidates]) => (
              <section className="candidate-reveal" key={position}>
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
                      Position group
                    </p>
                    <h2 className="mt-1 text-2xl font-black text-slate-950">{position}</h2>
                  </div>
                  <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-black uppercase tracking-[0.12em] text-slate-500">
                    {candidates.length} candidates
                  </span>
                </div>
                <div className={viewMode === 'grid' ? 'grid gap-4 lg:grid-cols-2' : 'grid gap-4'}>
                  {candidates.map((candidate) => (
                    <CandidateCard
                      candidate={candidate}
                      key={candidate.id}
                      reduceMotion={reduceMotion}
                      viewMode={viewMode}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <section className="rounded-lg border border-dashed border-slate-300 bg-white/75 p-10 text-center shadow-sm">
            <h3 className="text-lg font-black text-slate-950">No candidates found</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Adjust the search, position, or department filters to bring matching candidates back.
            </p>
          </section>
        )}
      </section>
    </div>
  );
}
