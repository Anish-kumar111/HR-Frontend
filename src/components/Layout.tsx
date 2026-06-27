import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';

const NAV = [
  { to: '/app/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/app/employees', label: 'Employees', icon: '👥' },
  { to: '/app/recruitment', label: 'Recruitment', icon: '🎯' },
  { to: '/app/applicants', label: 'Applicants', icon: '📥' },
  { to: '/app/onboarding', label: 'Onboarding', icon: '🛫' },
  { to: '/app/performance', label: 'Performance', icon: '🚀' },
  { to: '/app/assistant', label: 'AI Assistant', icon: '✨' },
];

const ROLE_LABELS: Record<string, string> = {
  admin: 'Administrator',
  hrbp: 'HR Business Partner',
  talent_acquisition: 'Talent Acquisition',
  learning_dev: 'Learning & Development',
  performance: 'Talent Management',
  comp_benefits: 'Compensation & Benefits',
  employee_relations: 'Employee Relations',
  hr_ops: 'HR Operations',
  payroll: 'Payroll',
  dei: 'DEI',
  employee: 'Employee',
};

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const initials = user?.full_name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform bg-ink text-slate-300 transition-transform lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-2 px-6 py-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white font-bold">H</div>
          <span className="text-lg font-bold text-white">Hauora HR</span>
        </div>
        <nav className="mt-4 space-y-1 px-3">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  isActive ? 'bg-brand-600 text-white' : 'hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <span>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="absolute bottom-0 w-full border-t border-white/10 p-4">
          <div className="text-xs text-slate-400">Signed in as</div>
          <div className="truncate text-sm font-medium text-white">{user?.full_name}</div>
          <div className="text-xs text-brand-300">{user ? ROLE_LABELS[user.role] : ''}</div>
        </div>
      </aside>

      {open && <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setOpen(false)} />}

      {/* Main */}
      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/80 px-4 py-3 backdrop-blur lg:px-8">
          <button className="btn-ghost lg:hidden" onClick={() => setOpen(true)}>
            ☰
          </button>
          <div className="flex flex-1 items-center justify-end gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
              {initials}
            </div>
            <button
              className="btn-secondary"
              onClick={() => {
                logout();
                navigate('/login');
              }}
            >
              Sign out
            </button>
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
