import { useEffect, useState } from 'react';
import { Hourglass } from 'lucide-react';
import { SUBSCRIPTION_DEADLINE, getCountdownParts } from '../lib/subscription';

function Unit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="w-14 sm:w-16 rounded-xl bg-white/10 border border-white/20 py-2.5 text-2xl sm:text-3xl font-bold text-white tabular-nums text-center">
        {String(value).padStart(2, '0')}
      </span>
      <span className="mt-1.5 text-[11px] uppercase tracking-wider text-blue-200 font-semibold">{label}</span>
    </div>
  );
}

export default function SubscriptionCountdown({ onSubscribe }: { onSubscribe?: () => void }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const parts = getCountdownParts(now);
  if (parts.expired) return null;

  return (
    <section className="rounded-2xl bg-gradient-to-br from-blue-700 to-blue-900 p-6 sm:p-8 text-white">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Hourglass className="w-6 h-6 text-amber-300 shrink-0 mt-1" />
          <div>
            <h2 className="text-xl sm:text-2xl font-bold">Free access ends soon</h2>
            <p className="text-blue-100 text-sm mt-1 max-w-xl">
              From 1 January 2027, viewing and downloading papers requires a 500 MWK semester
              subscription. Subscribe any time to keep uninterrupted access.
            </p>
          </div>
        </div>
        {onSubscribe && (
          <button
            onClick={onSubscribe}
            className="shrink-0 px-5 py-2.5 rounded-xl bg-amber-400 text-blue-950 text-sm font-bold hover:bg-amber-300 transition-colors"
          >
            Subscribe now
          </button>
        )}
      </div>
      <div className="mt-6 flex flex-wrap gap-3 sm:gap-4">
        <Unit value={parts.months} label="Months" />
        <Unit value={parts.days} label="Days" />
        <Unit value={parts.hours} label="Hours" />
        <Unit value={parts.minutes} label="Minutes" />
        <Unit value={parts.seconds} label="Seconds" />
      </div>
      <p className="mt-4 text-xs text-blue-200">Countdown to 1 January 2027 · shown to every user</p>
    </section>
  );
}

export { SUBSCRIPTION_DEADLINE };
