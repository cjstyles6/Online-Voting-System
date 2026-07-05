import { useEffect, useMemo, useState } from 'react';

function getRemainingParts(targetDate) {
  const diff = Math.max(new Date(targetDate).getTime() - Date.now(), 0);

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export function ElectionCountdown({ targetDate, compact = false, label = 'Time remaining' }) {
  const [remaining, setRemaining] = useState(() => getRemainingParts(targetDate));

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setRemaining(getRemainingParts(targetDate));
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [targetDate]);

  const parts = useMemo(
    () => [
      ['Days', remaining.days],
      ['Hours', remaining.hours],
      ['Minutes', remaining.minutes],
      ['Seconds', remaining.seconds],
    ],
    [remaining],
  );

  if (compact) {
    return (
      <span className="text-sm font-black text-slate-950">
        {remaining.days}d {remaining.hours}h {remaining.minutes}m
      </span>
    );
  }

  return (
    <div>
      <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/60">{label}</p>
      <div className="mt-3 grid grid-cols-4 gap-2">
        {parts.map(([partLabel, value]) => (
          <div className="rounded-2xl bg-slate-50 p-3 text-center" key={partLabel}>
            <p className="text-lg font-black text-slate-950">{String(value).padStart(2, '0')}</p>
            <p className="mt-1 text-[10px] font-black uppercase tracking-[0.14em] text-slate-400">
              {partLabel}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
