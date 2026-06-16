import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/auth-context';
import { cn } from '../lib/cn';
import { Button } from '../ui/button';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    isActive ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100',
  );

export function AppShell() {
  const { logout, correlationId } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
              Financial Platform
            </p>
            <h1 className="text-xl font-bold text-slate-900">Marketplace de Originação</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden max-w-[12rem] truncate rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600 sm:inline">
              Jornada: {correlationId.slice(0, 8)}…
            </span>
            <Button variant="ghost" onClick={logout}>
              Sair
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[220px_1fr]">
        <nav className="flex flex-row gap-2 lg:flex-col">
          <NavLink to="/jornada" className={navLinkClass}>
            Jornada de crédito
          </NavLink>
          <NavLink to="/arquitetura" className={navLinkClass}>
            Arquitetura ao vivo
          </NavLink>
        </nav>
        <main className="min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
