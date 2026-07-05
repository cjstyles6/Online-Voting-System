const participationStyles = {
  not_participated: 'bg-slate-100 text-slate-600',
  in_progress: 'bg-blue-50 text-blue-700',
  completed: 'bg-emerald-50 text-emerald-700',
};

const participationLabels = {
  not_participated: 'Not Participated',
  in_progress: 'Voting In Progress',
  completed: 'Vote Completed',
};

export function ParticipationBadge({ state }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-black ${
        participationStyles[state] || participationStyles.not_participated
      }`}
    >
      {participationLabels[state] || participationLabels.not_participated}
    </span>
  );
}
