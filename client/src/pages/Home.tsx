import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Home() {
  const { accessToken } = useAuth();

  return (
    <section className="space-y-10">
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900/60 to-slate-950/40 p-8 shadow-glow sm:p-12">
        <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-28 size-80 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="relative max-w-2xl space-y-5">
          <p className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-100">
            Dark-mode console for community help
          </p>
          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Route requests with clarity.{' '}
            <span className="bg-gradient-to-r from-cyan-200 to-indigo-200 bg-clip-text text-transparent">
              Helplytics
            </span>{' '}
            keeps your desk calm.
          </h1>
          <p className="text-base leading-relaxed text-slate-300">
            Track open needs, triage urgency, and publish new help requests in seconds — backed by your Helplytics
            API on port 5000.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-glow hover:brightness-110"
            >
              Open dashboard
            </Link>
            <Link
              to="/add-request"
              className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
            >
              New request
            </Link>
            {!accessToken ? (
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold text-slate-200 underline decoration-white/20 underline-offset-4 hover:decoration-cyan-300/60"
              >
                Sign in to sync
              </Link>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            title: 'Live grid',
            body: 'Scan every open request with category, urgency, and status chips tuned for night work.',
          },
          {
            title: 'Modal composer',
            body: 'Capture title and description quickly — the API classifies tags and urgency for you.',
          },
          {
            title: 'Session aware',
            body: 'JWT access tokens with refresh cookies keep the dashboard wired without noisy prompts.',
          },
        ].map((card) => (
          <div
            key={card.title}
            className="rounded-2xl border border-white/10 bg-slate-950/40 p-5 shadow-[0_20px_60px_-40px_rgb(0_0_0/0.8)]"
          >
            <h3 className="text-sm font-semibold text-white">{card.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">{card.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
