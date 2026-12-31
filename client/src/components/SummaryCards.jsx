import { CircleCheck, CircleX, Gauge, Server } from 'lucide-react';
import { summarize } from '../utils/format.js';

export default function SummaryCards({ monitors }) {
  const { total, up, down, averageLatency } = summarize(monitors);
  const cards = [
    { label: 'Total Monitors', value: total, Icon: Server, color: 'text-sky-400' },
    { label: 'Services UP', value: up, Icon: CircleCheck, color: 'text-emerald-400' },
    { label: 'Services DOWN', value: down, Icon: CircleX, color: 'text-rose-400' },
    {
      label: 'Average Latency',
      value: averageLatency === null ? '—' : `${averageLatency} ms`,
      Icon: Gauge,
      color: 'text-amber-400',
    },
  ];

  return (
    <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cards.map(({ label, value, Icon, color }) => (
        <div key={label} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm text-slate-400">{label}</p>
            <Icon className={`size-5 shrink-0 ${color}`} aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
        </div>
      ))}
    </section>
  );
}
