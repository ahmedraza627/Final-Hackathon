import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navClass = ({ isActive }: { isActive: boolean }) =>
  [
    'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    isActive
      ? 'bg-white/10 text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]'
      : 'text-slate-300 hover:bg-white/5 hover:text-white',
  ].join(' ');

export function AppShell() {
  const { accessToken, logout } = useAuth();

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070a12]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <NavLink to="/" className="group flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-cyan-400/20 to-indigo-500/25 ring-1 ring-cyan-400/25">
              <span className="text-sm font-bold tracking-tight text-cyan-200">H</span>
            </span>
            <div className="leading-tight">
              <div className="text-sm font-semibold text-white">Helplytics</div>
              <div className="text-xs text-slate-400">Community intelligence</div>
            </div>
          </NavLink>

          <nav className="flex flex-wrap items-center justify-end gap-1 sm:gap-2">
            <NavLink to="/" className={navClass} end>
              Home
            </NavLink>
            <NavLink to="/dashboard" className={navClass}>
              Dashboard
            </NavLink>
            <NavLink to="/add-request" className={navClass}>
              Add Request
            </NavLink>
            {accessToken ? (
              <button
                type="button"
                onClick={() => void logout()}
                className="ml-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-slate-200 hover:bg-white/10"
              >
                Sign out
              </button>
            ) : (
              <NavLink
                to="/login"
                className="ml-1 rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-500 px-3 py-2 text-sm font-semibold text-slate-950 shadow-glow hover:brightness-110"
              >
                Sign in
              </NavLink>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10">
        <Outlet />
      </main>

      <footer className="border-t border-white/10 py-8 text-center text-xs text-slate-500">
        Helplytics — built for faster community help routing.
      </footer>
    </div>
  );
}
