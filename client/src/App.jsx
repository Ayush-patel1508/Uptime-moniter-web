import { Activity, RefreshCw } from 'lucide-react';
import AddMonitorForm from './components/AddMonitorForm.jsx';
import MonitorCard from './components/MonitorCard.jsx';
import SummaryCards from './components/SummaryCards.jsx';
import { useMonitors } from './hooks/useMonitors.js';
import { useNow } from './hooks/useNow.js';

export default function App() {
  const { monitors, loading, refreshing, error, refresh, add, ping, remove } = useMonitors();
  const now = useNow();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-3">
            <Activity className="size-6 text-emerald-400" aria-hidden="true" />
            <div>
              <h1 className="text-lg font-semibold">Server Health &amp; Uptime Monitor</h1>
              <p className="text-xs text-slate-500">Auto-refreshes every 30 seconds</p>
            </div>
          </div>
          <button
            type="button"
            onClick={refresh}
            disabled={refreshing}
            className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-1.5 text-sm hover:bg-slate-900 disabled:opacity-50"
          >
            <RefreshCw className={`size-4 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
            Refresh
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        {error && (
          <div role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {error}
          </div>
        )}

        <SummaryCards monitors={monitors} />
        <AddMonitorForm onAdd={add} />

        {loading ? (
          <p className="py-12 text-center text-slate-500">Loading monitors…</p>
        ) : monitors.length === 0 ? (
          !error && (
            <p className="rounded-xl border border-dashed border-slate-800 py-12 text-center text-slate-500">
              No services yet. Add your first one above.
            </p>
          )
        ) : (
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {monitors.map((monitor) => (
              <MonitorCard key={monitor._id} monitor={monitor} now={now} onPing={ping} onDelete={remove} />
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
