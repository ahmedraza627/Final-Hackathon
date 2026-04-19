import { useEffect, useId, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, getApiErrorMessage } from '../api/client';
import type { ApiSuccess, HelpRequest } from '../api/types';

export function AddRequest() {
  const navigate = useNavigate();
  const titleId = useId();
  const descriptionId = useId();
  const [open, setOpen] = useState(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
        navigate('/dashboard');
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await api.post<ApiSuccess<HelpRequest>>('/v1/requests', { title, description });
      setOpen(false);
      navigate('/dashboard');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-10">
      <button
        type="button"
        aria-label="Close modal"
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
        onClick={() => {
          setOpen(false);
          navigate('/dashboard');
        }}
      />

      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-lg rounded-3xl border border-white/10 bg-[#0b1020] p-6 shadow-glow sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200/80">Helplytics</p>
            <h1 className="mt-1 text-2xl font-semibold text-white">New help request</h1>
            <p className="mt-2 text-sm text-slate-400">
              The API will classify urgency, category, and tags from your description.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              navigate('/dashboard');
            }}
            className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-sm text-slate-200 hover:bg-white/10"
          >
            Esc
          </button>
        </div>

        <form className="mt-6 space-y-4" onSubmit={(e) => void onSubmit(e)}>
          <div className="space-y-2">
            <label htmlFor={titleId} className="text-sm font-medium text-slate-200">
              Title
            </label>
            <input
              id={titleId}
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white outline-none ring-cyan-400/30 placeholder:text-slate-600 focus:ring-2"
              placeholder="e.g. Need help configuring MongoDB backups"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor={descriptionId} className="text-sm font-medium text-slate-200">
              Description
            </label>
            <textarea
              id={descriptionId}
              required
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full resize-y rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white outline-none ring-cyan-400/30 placeholder:text-slate-600 focus:ring-2"
              placeholder="Share context, constraints, and what “done” looks like."
            />
          </div>

          {error ? (
            <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-sm text-rose-50">{error}</div>
          ) : null}

          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate('/dashboard');
              }}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-100 hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-4 py-2 text-sm font-semibold text-slate-950 shadow-glow hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Publishing…' : 'Publish request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
