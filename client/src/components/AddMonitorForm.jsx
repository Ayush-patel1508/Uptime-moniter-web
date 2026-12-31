import { LoaderCircle, Plus } from 'lucide-react';
import { useState } from 'react';
import { getErrorMessage } from '../api/monitors.js';

const isHttpUrl = (value) => {
  if (!/^https?:\/\//i.test(value) || /\s/.test(value)) return false;
  try {
    return Boolean(new URL(value).hostname);
  } catch {
    return false;
  }
};

const inputClass =
  'w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none';

export default function AddMonitorForm({ onAdd }) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const payload = { name: name.trim(), url: url.trim() };

    if (!payload.name) return setError('Service name is required.');
    if (!isHttpUrl(payload.url)) return setError('Enter a valid URL starting with http:// or https://');

    setError('');
    setSubmitting(true);
    try {
      await onAdd(payload);
      setName('');
      setUrl('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="rounded-xl border border-slate-800 bg-slate-900 p-4">
      <h2 className="mb-3 text-sm font-medium text-slate-300">Add a service</h2>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          className={`${inputClass} sm:max-w-xs`}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Service name"
          aria-label="Service name"
          maxLength={100}
          disabled={submitting}
        />
        <input
          className={inputClass}
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com/health"
          aria-label="Service URL"
          disabled={submitting}
        />
        <button
          type="submit"
          disabled={submitting}
          className="flex items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium whitespace-nowrap text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
        >
          {submitting ? (
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Plus className="size-4" aria-hidden="true" />
          )}
          {submitting ? 'Checking…' : 'Add monitor'}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-rose-400">
          {error}
        </p>
      )}
    </form>
  );
}
