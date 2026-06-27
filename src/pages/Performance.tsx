import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useAuth, canManage } from '../lib/auth';
import { Badge, Button, Card, Loading, Modal, PageHeader } from '../components/ui';
import type { Employee, Goal, Review } from '../types';

const GOAL_TONE: Record<string, any> = {
  not_started: 'slate',
  in_progress: 'blue',
  at_risk: 'amber',
  completed: 'green',
};

// 9-box grid: rows = potential (high->low), cols = performance (low->high)
function NineBox({ reviews, empName }: { reviews: Review[]; empName: (id: number) => string }) {
  const cell = (perf: number, pot: number) =>
    reviews.filter((r) => r.performance_rating && r.potential_rating &&
      bucket(r.performance_rating) === perf && bucket(r.potential_rating) === pot);

  return (
    <div className="grid grid-cols-3 gap-2">
      {[3, 2, 1].map((pot) =>
        [1, 2, 3].map((perf) => {
          const items = cell(perf, pot);
          const highlight = perf === 3 && pot === 3;
          return (
            <div
              key={`${perf}-${pot}`}
              className={`min-h-[90px] rounded-lg border p-2 text-xs ${
                highlight ? 'border-brand-300 bg-brand-50' : 'border-slate-200 bg-white'
              }`}
            >
              <div className="mb-1 text-[10px] uppercase text-slate-400">
                {['Low', 'Med', 'High'][pot - 1]} pot · {['Low', 'Med', 'High'][perf - 1]} perf
              </div>
              {items.slice(0, 4).map((r) => (
                <div key={r.id} className="truncate text-slate-600">• {empName(r.employee_id)}</div>
              ))}
              {items.length > 4 && <div className="text-slate-400">+{items.length - 4} more</div>}
            </div>
          );
        })
      )}
    </div>
  );
}
const bucket = (n: number) => (n <= 2 ? 1 : n === 3 ? 2 : 3);

export default function Performance() {
  const { user } = useAuth();
  const editable = canManage(user);
  const qc = useQueryClient();
  const [tab, setTab] = useState<'goals' | 'reviews' | 'grid'>('goals');
  const [active, setActive] = useState<Review | null>(null);

  const { data: goals, isLoading: goalsLoading } = useQuery<Goal[]>({
    queryKey: ['goals'],
    queryFn: async () => (await api.get('/performance/goals')).data,
  });
  const { data: reviews } = useQuery<Review[]>({
    queryKey: ['reviews'],
    queryFn: async () => (await api.get('/performance/reviews')).data,
  });
  const { data: employees } = useQuery<Employee[]>({
    queryKey: ['employees-all'],
    queryFn: async () => (await api.get('/employees', { params: { limit: 500 } })).data,
  });
  const empName = (id: number) => employees?.find((e) => e.id === id)?.full_name ?? `#${id}`;

  const summarize = useMutation({
    mutationFn: async (id: number) =>
      (await api.post(`/performance/reviews/${id}/summarize`)).data as Review,
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['reviews'] });
      setActive(data);
    },
  });

  const tabs = [
    { key: 'goals', label: 'Goals & OKRs' },
    { key: 'reviews', label: 'Reviews' },
    { key: 'grid', label: '9-Box Grid' },
  ] as const;

  return (
    <div>
      <PageHeader title="Performance" subtitle="Goals, review cycles and talent calibration." />

      <div className="mb-5 flex gap-1 rounded-lg bg-slate-100 p-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition ${
              tab === t.key ? 'bg-white text-ink shadow-sm' : 'text-slate-500 hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'goals' &&
        (goalsLoading ? (
          <Loading />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {goals?.map((g) => (
              <Card key={g.id}>
                <div className="flex items-start justify-between gap-2">
                  <div className="font-medium">{g.title}</div>
                  <Badge tone={GOAL_TONE[g.status]}>{g.status.replace('_', ' ')}</Badge>
                </div>
                <div className="mt-1 text-xs text-slate-400">
                  {empName(g.employee_id)} · {g.category}
                </div>
                <div className="mt-3">
                  <div className="mb-1 flex justify-between text-xs text-slate-500">
                    <span>Progress</span>
                    <span>{g.progress}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100">
                    <div
                      className="h-2 rounded-full bg-gradient-to-r from-brand-500 to-indigo-500"
                      style={{ width: `${g.progress}%` }}
                    />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ))}

      {tab === 'reviews' && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs uppercase text-slate-400">
                <th className="px-5 py-3">Employee</th>
                <th className="px-5 py-3">Performance</th>
                <th className="px-5 py-3">Potential</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {reviews?.map((r) => (
                <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="px-5 py-3 font-medium">{empName(r.employee_id)}</td>
                  <td className="px-5 py-3">{r.performance_rating ?? '—'}/5</td>
                  <td className="px-5 py-3">{r.potential_rating ?? '—'}/5</td>
                  <td className="px-5 py-3">
                    <Badge tone={r.status === 'finalized' ? 'green' : 'slate'}>{r.status}</Badge>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Button variant="ghost" onClick={() => setActive(r)}>
                      View
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {tab === 'grid' && (
        <Card>
          <h3 className="mb-4 font-semibold">9-Box Talent Grid</h3>
          <NineBox reviews={reviews ?? []} empName={empName} />
        </Card>
      )}

      <Modal open={!!active} onClose={() => setActive(null)} title="Performance review">
        {active && (
          <div className="space-y-4">
            <div className="text-lg font-semibold">{empName(active.employee_id)}</div>
            <div className="flex gap-3">
              <Badge tone="brand">Perf {active.performance_rating ?? '—'}/5</Badge>
              <Badge tone="blue">Potential {active.potential_rating ?? '—'}/5</Badge>
            </div>
            {active.strengths && (
              <div>
                <div className="text-xs font-semibold uppercase text-slate-400">Strengths</div>
                <p className="text-sm text-slate-600">{active.strengths}</p>
              </div>
            )}
            {active.areas_for_improvement && (
              <div>
                <div className="text-xs font-semibold uppercase text-slate-400">Areas to improve</div>
                <p className="text-sm text-slate-600">{active.areas_for_improvement}</p>
              </div>
            )}
            {active.ai_summary ? (
              <div className="rounded-lg bg-slate-50 p-3 text-sm">
                <div className="mb-1 font-medium text-brand-700">✨ AI summary</div>
                <pre className="whitespace-pre-wrap font-sans text-slate-600">{active.ai_summary}</pre>
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-slate-200 p-3 text-sm text-slate-400">
                No AI summary yet.
              </div>
            )}
            {editable && (
              <Button loading={summarize.isPending} onClick={() => summarize.mutate(active.id)}>
                ✨ {active.ai_summary ? 'Regenerate' : 'Generate'} AI summary
              </Button>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
