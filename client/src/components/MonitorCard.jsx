import { ExternalLink, RefreshCw, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { timeAgo } from '../utils/format.js';
import HistoryBars from './HistoryBars.jsx';
import StatusBadge from './StatusBadge.jsx';

const buttonClass =
  'flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-sm disabled:opacity-50';

export default function MonitorCard({ monitor, now, onPing, onDelete }) {
  const [busy, setBusy] = useState(null); // 'ping' | 'delete' | null
  const { _id, name, url, status, responseTime, lastChecked, history } = monitor;

  const run = async (action, fn) => {
    setBusy(action);
    await fn(_id);
    setBusy(null);
  };

  const handleDelete = () => {
    if (window.confirm(`Delete "${name}" and its check history?`)) run('delete', onDelete);
  };

  return (
    <article className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-slate-900 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-medium">{name}</h3>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-0.5 flex items-center gap-1 text-sm text-sky-400 hover:underline"
          >
            <span className="truncate">{url}</span>
            <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
          </a>
        </div>
        <StatusBadge status={status} />
      </div>

      <dl className="grid grid-cols-2 gap-2 text-sm">
        <div>
          <dt className="text-slate-500">Response time</dt>
          <dd className="font-mono">{lastChecked ? `${responseTime} ms` : '—'}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Last checked</dt>
          <dd title={lastChecked ? new Date(lastChecked).toLocaleString() : undefined}>
            {timeAgo(lastChecked, now)}
          </dd>
        </div>
      </dl>

      <HistoryBars history={history} />

      <div className="flex justify-end gap-2">
        <button
          type="button"
          className={`${buttonClass} hover:bg-slate-800`}
          disabled={busy !== null}
          onClick={() => run('ping', onPing)}
        >
          <RefreshCw className={`size-4 ${busy === 'ping' ? 'animate-spin' : ''}`} aria-hidden="true" />
          Ping Now
        </button>
        <button
          type="button"
          className={`${buttonClass} text-rose-400 hover:bg-rose-500/10`}
          disabled={busy !== null}
          onClick={handleDelete}
        >
          <Trash2 className="size-4" aria-hidden="true" />
          Delete
        </button>
      </div>
    </article>
  );
}
