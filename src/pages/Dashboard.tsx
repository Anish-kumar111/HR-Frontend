import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../lib/api';
import { Card, Loading, PageHeader, StatCard } from '../components/ui';
import type { Overview } from '../types';

const PIE_COLORS = ['#6366f1', '#818cf8', '#a5b4fc', '#c7d2fe', '#e0e7ff'];

function useAnalytics<T>(path: string) {
  return useQuery<T>({
    queryKey: ['analytics', path],
    queryFn: async () => (await api.get(`/analytics/${path}`)).data,
  });
}

export default function Dashboard() {
  const overview = useAnalytics<Overview>('overview');
  const byDept = useAnalytics<{ department: string; count: number }[]>('headcount-by-department');
  const funnel = useAnalytics<{ stage: string; count: number }[]>('recruitment-funnel');
  const trend = useAnalytics<{ month: string; applications: number }[]>('hiring-trend');
  const diversity = useAnalytics<{ gender: string; count: number }[]>('diversity');
  const goals = useAnalytics<{ by_status: { status: string; count: number }[]; completion_rate: number }>(
    'goal-completion'
  );

  if (overview.isLoading) return <Loading label="Loading analytics…" />;
  const o = overview.data!;

  return (
    <div>
      <PageHeader
        title="People Analytics"
        subtitle="Live overview of your workforce, hiring and performance."
      />

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Headcount" value={o.headcount} icon="👥" accent="brand" />
        <StatCard label="Active" value={o.active} icon="✅" accent="green" />
        <StatCard label="Attrition" value={`${o.attrition_rate}%`} icon="📉" accent="amber" />
        <StatCard label="Open roles" value={o.open_positions} icon="🎯" accent="blue" />
        <StatCard label="In pipeline" value={o.open_applications} icon="📨" accent="brand" />
        <StatCard label="Hires" value={o.hires} icon="🎉" accent="green" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Headcount by department */}
        <Card>
          <h3 className="mb-4 font-semibold">Headcount by department</h3>
          {byDept.data && (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={byDept.data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f7" />
                <XAxis dataKey="department" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} fill="#6366f1" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        {/* Hiring trend */}
        <Card>
          <h3 className="mb-4 font-semibold">Applications — last 6 months</h3>
          {trend.data && (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={trend.data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f7" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="applications" stroke="#4f46e5" strokeWidth={3} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </Card>

        {/* Recruitment funnel */}
        <Card>
          <h3 className="mb-4 font-semibold">Recruitment funnel</h3>
          {funnel.data && (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={funnel.data} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#eef2f7" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="stage" tick={{ fontSize: 11 }} width={80} />
                <Tooltip />
                <Bar dataKey="count" radius={[0, 6, 6, 0]} fill="#818cf8" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        {/* Diversity + goals */}
        <Card>
          <h3 className="mb-4 font-semibold">Gender diversity</h3>
          <div className="flex items-center">
            {diversity.data && (
              <ResponsiveContainer width="60%" height={220}>
                <PieChart>
                  <Pie
                    data={diversity.data}
                    dataKey="count"
                    nameKey="gender"
                    innerRadius={50}
                    outerRadius={85}
                    paddingAngle={2}
                  >
                    {diversity.data.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
            <div className="flex-1 space-y-2">
              {diversity.data?.map((d, i) => (
                <div key={d.gender} className="flex items-center gap-2 text-sm">
                  <span className="h-3 w-3 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                  <span className="capitalize text-slate-600">{d.gender}</span>
                  <span className="ml-auto font-semibold">{d.count}</span>
                </div>
              ))}
              {goals.data && (
                <div className="mt-4 rounded-lg bg-brand-50 p-3">
                  <div className="text-xs text-slate-500">Goal completion</div>
                  <div className="text-2xl font-bold text-brand-700">{goals.data.completion_rate}%</div>
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
