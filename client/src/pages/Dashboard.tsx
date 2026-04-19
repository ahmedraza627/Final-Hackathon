import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, getApiErrorMessage } from '../api/client';
import type { ApiSuccess, HelpRequest } from '../api/types';

function urgencyStyles(u: HelpRequest['urgency']) {
  if (u === 'high') return 'border-rose-400/30 bg-rose-500/10 text-rose-100';
  if (u === 'medium') return 'border-amber-400/30 bg-amber-500/10 text-amber-100';
  return 'border-emerald-400/25 bg-emerald-500/10 text-emerald-100';
}

function statusStyles(s: HelpRequest['status']) {
  if (s === 'solved') return 'border-emerald-400/30 text-emerald-100';
  if (s === 'in_progress') return 'border-sky-400/30 text-sky-100';
  return 'border-slate-400/30 text-slate-100';
}

export function Dashboard() {
  const [requests, setRequests] = useState<HelpRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get<ApiSuccess<HelpRequest[]>>('/v1/requests', {
          params: { page: 1, limit: 100 },
        });
        if (!cancelled) {
          setRequests(res.data.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(getApiErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-white">Request desk</h1>
          <p className="mt-1 text-sm text-slate-400">
            Every non-deleted ticket from <span className="font-mono text-cyan-200/90">GET /v1/requests</span>
          </p>
        </div>
        <Link
          to="/add-request"
          className="inline-flex w-fit items-center justify-center rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-4 py-2 text-sm font-semibold text-slate-950 shadow-glow hover:brightness-110"
        >
          Add request
        </Link>
      </div>

      {loading ? (
        <div className="grid min-h-[30vh] place-items-center text-sm text-slate-400">Pulling latest requests…</div>
      ) : null}

      {error ? (
        <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-sm text-rose-50">{error}</div>
      ) : null}

      {!loading && !error && requests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-slate-950/40 p-10 text-center text-sm text-slate-400">
          No requests yet.{' '}
          <Link className="font-semibold text-cyan-300 hover:text-cyan-200" to="/add-request">
            Publish the first one
          </Link>
          .
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {requests.map((r) => (
          <article
            key={r._id}
            className="group relative flex flex-col gap-3 overflow-hidden rounded-2xl border border-white/10 bg-slate-950/50 p-5 shadow-[0_24px_80px_-48px_rgb(0_0_0/0.9)] transition hover:border-cyan-400/25 hover:shadow-glow"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={[
                  'rounded-full border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide',
                  urgencyStyles(r.urgency),
                ].join(' ')}
              >
                {r.urgency}
              </span>
              <span
                className={[
                  'rounded-full border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide',
                  statusStyles(r.status),
                ].join(' ')}
              >
                {r.status.replace('_', ' ')}
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-slate-200">
                {r.category}
              </span>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-white">{r.title}</h2>
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-400">{r.description}</p>
            </div>

            {r.tags?.length ? (
              <div className="flex flex-wrap gap-2">
                {r.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-white/10 bg-white/5 px-2 py-1 font-mono text-[11px] text-cyan-100/90"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            ) : null}

            <div className="mt-auto flex items-center justify-between border-t border-white/5 pt-3 text-xs text-slate-500">
              <span>
                {r.creatorName ? (
                  <>
                    by <span className="text-slate-300">{r.creatorName}</span>
                  </>
                ) : (
                  <>creator {r.creator.slice(0, 6)}…</>
                )}
              </span>
              {r.createdAt ? (
                <time className="font-mono text-[11px] text-slate-500" dateTime={r.createdAt}>
                  {new Date(r.createdAt).toLocaleString()}
                </time>
              ) : null}
            </div>

            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent opacity-0 transition group-hover:opacity-100" />
          </article>
        ))}
      </div>
    </div>
  );
}
