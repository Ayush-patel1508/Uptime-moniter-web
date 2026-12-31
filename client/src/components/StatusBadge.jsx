const STYLES = {
  UP: 'bg-emerald-500/10 text-emerald-400 ring-emerald-500/30',
  DOWN: 'bg-rose-500/10 text-rose-400 ring-rose-500/30',
  PENDING: 'bg-slate-500/10 text-slate-400 ring-slate-500/30',
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${STYLES[status] ?? STYLES.PENDING}`}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}
