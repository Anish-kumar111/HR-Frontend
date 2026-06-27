import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { Badge, Card, Loading, PageHeader, ProgressBar } from '../components/ui';
import type { AggregateOnboarding, OnboardingStatus, OnboardingSummary } from '../types';

const STATUS_META: Record<OnboardingStatus, { label: string; tone: any }> = {
  documents: { label: 'Document Collection', tone: 'blue' },
  approvals: { label: 'Approvals', tone: 'amber' },
  provisioning: { label: 'IT Provisioning', tone: 'brand' },
  preboarding: { label: 'Preboarding', tone: 'brand' },
  active: { label: 'Active', tone: 'green' },
  completed: { label: 'Completed', tone: 'green' },
};

function AnalyticsCard({
  label,
  value,
  suffix,
  icon,
  tone = 'blue',
}: {
  label: string;
  value: number | string;
  suffix?: string;
  icon: string;
  tone?: 'blue' | 'amber' | 'green' | 'brand';
}) {
  const tones: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600',
    amber: 'bg-amber-50 text-amber-600',
    green: 'bg-emerald-50 text-emerald-600',
    brand: 'bg-brand-50 text-brand-600',
  };
  return (
    <Card className="flex items-center gap-3">
      <div className={`flex h-11 w-11 items-center justify-center rounded-xl text-lg ${tones[tone]}`}>{icon}</div>
      <div>
        <div className="text-2xl font-bold text-ink">
          {value}
          {suffix && <span className="text-base font-semibold text-slate-400">{suffix}</span>}
        </div>
        <div className="text-xs text-slate-500">{label}</div>
      </div>
    </Card>
  );
}

export default function Onboarding() {
  const navigate = useNavigate();
  const { data: list, isLoading } = useQuery<OnboardingSummary[]>({
    queryKey: ['onboardings'],
    queryFn: async () => (await api.get('/onboarding')).data,
  });
  const { data: agg } = useQuery<AggregateOnboarding>({
    queryKey: ['onboarding-analytics'],
    queryFn: async () => (await api.get('/onboarding/analytics')).data,
  });

  return (
    <div>
      <PageHeader
        title="Onboarding"
        subtitle="Track every new hire from offer to fully active employee."
      />

      {/* Analytics cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <AnalyticsCard label="Active onboardings" value={agg?.active_onboardings ?? 0} icon="🚀" tone="brand" />
        <AnalyticsCard label="Avg. completion" value={agg?.avg_completion ?? 0} suffix="%" icon="📈" tone="blue" />
        <AnalyticsCard label="Readiness score" value={agg?.avg_readiness ?? 0} suffix="%" icon="✅" tone="green" />
        <AnalyticsCard label="Pending tasks" value={agg?.total_pending ?? 0} icon="📋" tone="amber" />
        <AnalyticsCard label="Upcoming deadlines" value={agg?.upcoming_deadlines ?? 0} icon="⏰" tone="amber" />
        <AnalyticsCard label="Doc completion" value={agg?.avg_document_completion ?? 0} suffix="%" icon="📁" tone="blue" />
      </div>

      {/* List */}
      <div className="mt-6">
        {isLoading ? (
          <Loading />
        ) : list && list.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {list.map((o) => (
              <button
                key={o.id}
                onClick={() => navigate(`/app/onboarding/${o.id}`)}
                className="card p-5 text-left transition hover:-translate-y-0.5 hover:shadow-lift"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
                      {o.employee_name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                    </div>
                    <div>
                      <div className="font-semibold text-ink">{o.employee_name}</div>
                      <div className="text-xs text-slate-500">{o.title} · {o.department}</div>
                    </div>
                  </div>
                  <Badge tone={STATUS_META[o.status].tone}>{STATUS_META[o.status].label}</Badge>
                </div>

                <div className="mt-4">
                  <div className="mb-1 flex justify-between text-xs text-slate-500">
                    <span>Onboarding progress</span>
                    <span className="font-semibold text-ink">{o.overall_completion}%</span>
                  </div>
                  <ProgressBar value={o.overall_completion} tone="blue" />
                </div>

                <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                  <span>📋 {o.pending_tasks} pending</span>
                  <span>🎯 Readiness {o.readiness_score}%</span>
                  {o.joining_date && <span>📅 {o.joining_date}</span>}
                </div>
              </button>
            ))}
          </div>
        ) : (
          <Card className="py-16 text-center text-slate-400">
            No onboardings yet. Hire a candidate from the{' '}
            <span className="font-medium text-brand-600">Recruitment</span> pipeline to start one.
          </Card>
        )}
      </div>
    </div>
  );
}
