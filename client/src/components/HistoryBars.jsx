const SLOTS = 20;
const COLORS = { UP: 'bg-emerald-500', DOWN: 'bg-rose-500', PENDING: 'bg-slate-600' };

// One bar per check, oldest on the left. Height shows latency relative to the slowest.
export default function HistoryBars({ history = [] }) {
  const checks = history.slice(-SLOTS);
  const slowest = Math.max(1, ...checks.map((c) => c.responseTime));
  const upCount = checks.filter((c) => c.status === 'UP').length;

  return (
    <div>
      <div
        className="flex h-10 items-end gap-0.5"
        role="img"
        aria-label={`${upCount} of the last ${checks.length} checks were up`}
      >
        {Array.from({ length: SLOTS - checks.length }, (_, i) => (
          <span key={`empty-${i}`} className="h-1 flex-1 rounded-sm bg-slate-800" />
        ))}
        {checks.map((check, i) => (
          <span
            key={`${check.timestamp}-${i}`}
            className={`flex-1 rounded-sm ${COLORS[check.status]}`}
            style={{
              height: check.status === 'DOWN' ? '100%' : `${Math.max(15, (check.responseTime / slowest) * 100)}%`,
            }}
            title={`${check.status} · ${check.responseTime} ms · ${new Date(check.timestamp).toLocaleString()}`}
          />
        ))}
      </div>
      <p className="mt-1 text-xs text-slate-500">
        {checks.length ? `${Math.round((upCount / checks.length) * 100)}% up · last ${checks.length} ${checks.length === 1 ? 'check' : 'checks'}` : 'No checks yet'}
      </p>
    </div>
  );
}
