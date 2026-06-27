import { Link } from 'react-router-dom';

const FEATURES = [
  {
    icon: '🎯',
    title: 'AI Recruitment',
    desc: 'Auto-screen and rank applicants against each role. Cut time-to-hire and surface the top 20% instantly.',
  },
  {
    icon: '👥',
    title: 'Employee Records',
    desc: 'A single source of truth for your people — directory, org chart, status and documents, beautifully organized.',
  },
  {
    icon: '🚀',
    title: 'Performance & Goals',
    desc: 'Run review cycles, track OKRs, and let AI draft balanced, bias-aware review summaries in seconds.',
  },
  {
    icon: '📊',
    title: 'People Analytics',
    desc: 'Live dashboards for headcount, attrition, hiring funnel, diversity and goal completion — no spreadsheets.',
  },
  {
    icon: '✨',
    title: 'HR Copilot',
    desc: 'Ask anything — policy drafting, attrition strategy, interview plans. Your team\'s on-demand HR expert.',
  },
  {
    icon: '🔐',
    title: 'Role-based Access',
    desc: 'Built around the Ulrich model: HRBPs, TA, L&D, C&B and Ops each see exactly what they need.',
  },
];

const STATS = [
  { value: '60%', label: 'less time on busywork' },
  { value: '3x', label: 'faster candidate screening' },
  { value: '40%', label: 'faster review cycles' },
  { value: '100%', label: 'of your HR data in one place' },
];

const STEPS = [
  { n: '1', title: 'Connect your team', desc: 'Import employees or start fresh. Roles map to your HR operating model.' },
  { n: '2', title: 'Automate the busywork', desc: 'AI screens candidates, drafts reviews, and answers HR questions 24/7.' },
  { n: '3', title: 'Decide with data', desc: 'Real-time analytics turn your people data into action you can take today.' },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-white text-ink">
      {/* Nav */}
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white font-bold">H</div>
            <span className="text-lg font-bold">Hauora HR</span>
          </div>
          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#features" className="hover:text-ink">Features</a>
            <a href="#how" className="hover:text-ink">How it works</a>
            <a href="#stats" className="hover:text-ink">Results</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-ghost">Sign in</Link>
            <Link to="/login" className="btn-primary">Get started</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-brand-50 via-white to-white" />
        <div className="absolute -right-32 -top-32 -z-10 h-96 w-96 rounded-full bg-brand-200/40 blur-3xl" />
        <div className="absolute -left-24 top-40 -z-10 h-72 w-72 rounded-full bg-indigo-200/40 blur-3xl" />
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:py-28">
          <div className="animate-fade-up">
            <span className="badge bg-brand-100 text-brand-700">✨ AI-powered HR platform</span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              The HR copilot that does the <span className="bg-gradient-to-r from-brand-600 to-indigo-500 bg-clip-text text-transparent">busywork for you</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-slate-600">
              Hauora HR automates recruitment, performance reviews, and people analytics — so your
              HR team spends time on people, not paperwork.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to="/login" className="btn-primary px-6 py-3 text-base shadow-lift">
                Start free →
              </Link>
              <a href="#features" className="btn-secondary px-6 py-3 text-base">
                See features
              </a>
            </div>
            <p className="mt-4 text-sm text-slate-400">
              Demo login: <span className="font-mono text-slate-600">admin@hr.app</span> / <span className="font-mono text-slate-600">password123</span>
            </p>
          </div>

          {/* Hero mock dashboard */}
          <div className="animate-fade-up [animation-delay:120ms]">
            <div className="card animate-float p-5 shadow-lift">
              <div className="mb-4 flex items-center justify-between">
                <div className="font-semibold">People Overview</div>
                <span className="badge bg-emerald-100 text-emerald-700">Live</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  ['Headcount', '248', 'brand'],
                  ['Attrition', '6.2%', 'amber'],
                  ['Open roles', '14', 'blue'],
                ].map(([label, val]) => (
                  <div key={label} className="rounded-lg bg-slate-50 p-3">
                    <div className="text-2xl font-bold">{val}</div>
                    <div className="text-xs text-slate-500">{label}</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex h-32 items-end gap-2 rounded-lg bg-slate-50 p-3">
                {[40, 65, 50, 80, 60, 95, 75].map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t bg-gradient-to-t from-brand-500 to-brand-300"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
              <div className="mt-4 flex items-center gap-3 rounded-lg border border-brand-100 bg-brand-50 p-3">
                <div className="text-xl">✨</div>
                <div className="text-sm text-slate-600">
                  <span className="font-semibold text-brand-700">AI:</span> 12 candidates auto-screened, top 3 ready for interview.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section id="stats" className="border-y border-slate-100 bg-slate-50">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-6 py-12 md:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-3xl font-extrabold text-brand-600 sm:text-4xl">{s.value}</div>
              <div className="mt-1 text-sm text-slate-500">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-6 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">Everything your people team needs</h2>
          <p className="mt-4 text-slate-600">
            One platform across the full HR operating model — automation where it counts, insight where it matters.
          </p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="card p-6 transition hover:-translate-y-1 hover:shadow-lift">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-2xl">
                {f.icon}
              </div>
              <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="bg-slate-50 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">Live in three steps</h2>
            <p className="mt-4 text-slate-600">From spreadsheets to a smart HR platform in an afternoon.</p>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n} className="relative card p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-lg font-bold text-white">
                  {s.n}
                </div>
                <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-indigo-600 px-8 py-16 text-center text-white shadow-lift">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <h2 className="text-3xl font-bold sm:text-4xl">Ready to give your HR team superpowers?</h2>
          <p className="mx-auto mt-4 max-w-xl text-brand-100">
            Join modern people teams automating the repetitive and focusing on what matters.
          </p>
          <Link to="/login" className="btn mt-8 bg-white px-8 py-3 text-base font-semibold text-brand-700 hover:bg-brand-50">
            Get started free →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-sm text-slate-500 sm:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded bg-brand-600 text-xs font-bold text-white">H</div>
            <span className="font-semibold text-ink">Hauora HR</span>
          </div>
          <div>© 2026 Hauora HR. Built for modern people teams.</div>
        </div>
      </footer>
    </div>
  );
}
