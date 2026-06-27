import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useAuth, canManage } from '../lib/auth';
import { Badge, Button, Card, Loading, ProgressBar, ProgressRing } from '../components/ui';
import type {
  OnboardingDetail as Detail,
  OnboardingStatus,
  OnboardingTask,
  TaskStatus,
} from '../types';

const STATUS_TONE: Record<TaskStatus, any> = {
  pending: 'slate',
  in_progress: 'blue',
  completed: 'green',
  approved: 'green',
  rejected: 'red',
};
const DONE = (s: TaskStatus) => s === 'completed' || s === 'approved';

const STAGES: { key: OnboardingStatus; label: string; icon: string }[] = [
  { key: 'documents', label: 'Documents', icon: '📁' },
  { key: 'approvals', label: 'Approvals', icon: '✅' },
  { key: 'provisioning', label: 'IT & Assets', icon: '💻' },
  { key: 'preboarding', label: 'Preboarding', icon: '📝' },
  { key: 'active', label: 'Active', icon: '🎉' },
];

function SectionTitle({ icon, title, desc, right }: { icon: string; title: string; desc?: string; right?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-lg">{icon}</div>
        <div>
          <h2 className="text-lg font-semibold text-ink">{title}</h2>
          {desc && <p className="text-xs text-slate-500">{desc}</p>}
        </div>
      </div>
      {right}
    </div>
  );
}

export default function OnboardingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const editable = canManage(user);
  const qc = useQueryClient();
  const [comments, setComments] = useState<Record<number, string>>({});

  const { data, isLoading } = useQuery<Detail>({
    queryKey: ['onboarding', id],
    queryFn: async () => (await api.get(`/onboarding/${id}`)).data,
  });

  const updateTask = useMutation({
    mutationFn: async ({ taskId, body }: { taskId: number; body: Partial<OnboardingTask> }) =>
      (await api.patch(`/onboarding/${id}/tasks/${taskId}`, body)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['onboarding', id] });
      qc.invalidateQueries({ queryKey: ['onboardings'] });
      qc.invalidateQueries({ queryKey: ['onboarding-analytics'] });
    },
  });

  const updateOnboarding = useMutation({
    mutationFn: async (body: { status: OnboardingStatus }) =>
      (await api.patch(`/onboarding/${id}`, body)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['onboarding', id] }),
  });

  if (isLoading || !data) return <Loading label="Loading onboarding…" />;

  const a = data.analytics;
  const byCat = (c: OnboardingTask['category']) => data.tasks.filter((t) => t.category === c);
  const currentStageIdx = Math.max(0, STAGES.findIndex((s) => s.key === data.status));
  const toggle = (t: OnboardingTask) =>
    updateTask.mutate({ taskId: t.id, body: { status: DONE(t.status) ? 'pending' : 'completed' } });

  return (
    <div className="space-y-6">
      <Link to="/app/onboarding" className="text-sm text-blue-600 hover:underline">
        ← Back to onboarding
      </Link>

      {/* ---------- Profile summary ---------- */}
      <Card className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-2xl font-bold">
              {data.employee.full_name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
            </div>
            <div>
              <div className="text-2xl font-bold">{data.employee.full_name}</div>
              <div className="text-blue-100">{data.employee.title} · {data.employee.department}</div>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-blue-100">
                <span>✉️ {data.employee.email}</span>
                {data.employee.phone && <span>📞 {data.employee.phone}</span>}
                {data.employee.location && <span>📍 {data.employee.location}</span>}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
            <div>
              <div className="text-blue-200">Reporting manager</div>
              <div className="font-medium">{data.reporting_manager_name ?? '—'}</div>
            </div>
            <div>
              <div className="text-blue-200">Joining date</div>
              <div className="font-medium">{data.joining_date ?? 'TBD'}</div>
            </div>
            <div>
              <div className="text-blue-200">Team</div>
              <div className="font-medium">{data.team ?? '—'}</div>
            </div>
            <div>
              <div className="text-blue-200">Onboarding stage</div>
              <div className="font-medium capitalize">{data.status}</div>
            </div>
          </div>
        </div>
      </Card>

      {/* ---------- Analytics cards ---------- */}
      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="flex items-center justify-center lg:col-span-3">
          <ProgressRing value={a.overall_completion} label="Complete" />
        </Card>
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-9 lg:grid-cols-4">
          <Mini label="Readiness score" value={`${a.readiness_score}%`} icon="🎯" tone="green" />
          <Mini label="Pending tasks" value={a.pending_tasks} icon="📋" tone="amber" />
          <Mini label="Upcoming deadlines" value={a.upcoming_deadlines} icon="⏰" tone="amber" />
          <Mini label="Document completion" value={`${a.document_completion}%`} icon="📁" tone="blue" />
          <Mini label="Completed" value={`${a.completed_tasks}/${a.total_tasks}`} icon="✅" tone="green" />
          <Mini label="Overdue" value={a.overdue_tasks} icon="🚨" tone={a.overdue_tasks ? 'red' : 'slate'} />
          <Mini label="Blocked" value={a.blocked_tasks} icon="⛔" tone={a.blocked_tasks ? 'red' : 'slate'} />
          <Mini label="Stage" value={STAGES[currentStageIdx].label} icon={STAGES[currentStageIdx].icon} tone="brand" />
        </div>
      </div>

      {/* ---------- Stage timeline ---------- */}
      <Card>
        <div className="flex items-center justify-between overflow-x-auto">
          {STAGES.map((s, i) => {
            const done = i < currentStageIdx || data.status === 'completed';
            const active = i === currentStageIdx && data.status !== 'completed';
            return (
              <div key={s.key} className="flex flex-1 items-center">
                <button
                  disabled={!editable}
                  onClick={() => editable && updateOnboarding.mutate({ status: s.key })}
                  className="flex min-w-[90px] flex-col items-center gap-1"
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold transition ${
                      done
                        ? 'bg-emerald-500 text-white'
                        : active
                        ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {done ? '✓' : s.icon}
                  </div>
                  <span className={`text-xs font-medium ${active ? 'text-blue-700' : 'text-slate-500'}`}>
                    {s.label}
                  </span>
                </button>
                {i < STAGES.length - 1 && (
                  <div className={`mx-1 h-0.5 flex-1 ${done ? 'bg-emerald-400' : 'bg-slate-200'}`} />
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* ---------- Document Collection ---------- */}
      <div>
        <SectionTitle
          icon="📁"
          title="Document Collection"
          desc="Collect and verify all required new-hire documents."
          right={<Badge tone="blue">{a.document_completion}% complete</Badge>}
        />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.document_cards.map((card) => {
            const items = data.tasks.filter((t) => t.category === 'document' && t.group === card.group);
            return (
              <Card key={card.group}>
                <div className="mb-3 flex items-center justify-between">
                  <div className="font-semibold text-ink">{card.group}</div>
                  <Badge tone={card.percent === 100 ? 'green' : card.percent > 0 ? 'amber' : 'slate'}>
                    {card.completed}/{card.total}
                  </Badge>
                </div>
                <ProgressBar value={card.percent} tone={card.percent === 100 ? 'green' : 'blue'} className="mb-3" />
                <ul className="space-y-2">
                  {items.map((t) => (
                    <li key={t.id} className="flex items-center justify-between gap-2 text-sm">
                      <span className={DONE(t.status) ? 'text-slate-400 line-through' : 'text-slate-700'}>
                        {t.title}
                      </span>
                      <button
                        disabled={!editable || updateTask.isPending}
                        onClick={() => toggle(t)}
                        className={`badge ${
                          DONE(t.status)
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-100 text-slate-500 hover:bg-blue-100 hover:text-blue-700'
                        }`}
                      >
                        {DONE(t.status) ? 'Uploaded ✓' : 'Upload'}
                      </button>
                    </li>
                  ))}
                </ul>
              </Card>
            );
          })}
        </div>
      </div>

      {/* ---------- Approval Workflow ---------- */}
      <div>
        <SectionTitle icon="✅" title="Approval Workflow" desc="Sign-offs required before the new hire is activated." />
        <div className="grid gap-4 md:grid-cols-2">
          {byCat('approval').map((t) => (
            <Card key={t.id}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-sm ${
                      t.status === 'approved'
                        ? 'bg-emerald-100 text-emerald-700'
                        : t.status === 'rejected'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {t.status === 'approved' ? '✓' : t.status === 'rejected' ? '✕' : '⏳'}
                  </div>
                  <div>
                    <div className="font-semibold text-ink">{t.group}</div>
                    <div className="text-xs text-slate-500">{t.title}</div>
                  </div>
                </div>
                <Badge tone={STATUS_TONE[t.status]}>{t.status}</Badge>
              </div>

              {t.comment && (
                <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">💬 {t.comment}</div>
              )}

              {editable && t.status !== 'approved' && (
                <div className="mt-3 space-y-2">
                  <input
                    className="input text-sm"
                    placeholder="Add an approval comment…"
                    value={comments[t.id] ?? ''}
                    onChange={(e) => setComments({ ...comments, [t.id]: e.target.value })}
                  />
                  <div className="flex gap-2">
                    <Button
                      onClick={() =>
                        updateTask.mutate({ taskId: t.id, body: { status: 'approved', comment: comments[t.id] || t.comment } })
                      }
                    >
                      Approve
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() =>
                        updateTask.mutate({ taskId: t.id, body: { status: 'rejected', comment: comments[t.id] || t.comment } })
                      }
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>

      {/* ---------- IT & Asset Provisioning ---------- */}
      <div>
        <SectionTitle
          icon="💻"
          title="IT & Asset Provisioning"
          desc="Email, system access, software, hardware and asset tracking."
          right={<Badge tone="brand">{a.by_category.provisioning?.percent ?? 0}% complete</Badge>}
        />
        <Card className="divide-y divide-slate-100 p-0">
          {byCat('provisioning').map((t) => (
            <ChecklistRow key={t.id} task={t} editable={editable} onToggle={() => toggle(t)} busy={updateTask.isPending} />
          ))}
        </Card>
      </div>

      {/* ---------- Preboarding ---------- */}
      <div>
        <SectionTitle
          icon="📝"
          title="Preboarding — Employee Self-Service"
          desc="Tasks the new hire completes before day one."
          right={<Badge tone="brand">{a.by_category.preboarding?.percent ?? 0}% complete</Badge>}
        />
        <div className="grid gap-3 md:grid-cols-2">
          {byCat('preboarding').map((t) => (
            <Card key={t.id} className="flex items-center justify-between gap-3 py-3">
              <ChecklistInline task={t} />
              <button
                disabled={!editable || updateTask.isPending}
                onClick={() => toggle(t)}
                className={`badge ${DONE(t.status) ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500 hover:bg-blue-100 hover:text-blue-700'}`}
              >
                {DONE(t.status) ? 'Done ✓' : 'Mark done'}
              </button>
            </Card>
          ))}
        </div>
      </div>

      {/* ---------- Active Employee ---------- */}
      <div>
        <SectionTitle icon="🎉" title="Active Employee" desc="Welcome, team assignment, orientation and first-week plan." />
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-1 bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
            <div className="text-3xl">🎉</div>
            <div className="mt-2 text-lg font-semibold">Welcome aboard!</div>
            <p className="mt-1 text-sm text-emerald-50">{data.welcome_message ?? 'Welcome to the team!'}</p>
            <div className="mt-4 space-y-1 text-sm">
              <div>👥 Team: <span className="font-medium">{data.team ?? '—'}</span></div>
              <div>🧑‍🏫 Buddy: <span className="font-medium">{data.buddy ?? 'To be assigned'}</span></div>
              <div>📅 Orientation: <span className="font-medium">{data.orientation_at ? new Date(data.orientation_at).toLocaleString() : 'To be scheduled'}</span></div>
            </div>
          </Card>
          <Card className="lg:col-span-2">
            <div className="mb-3 flex items-center justify-between">
              <div className="font-semibold">First-week tasks</div>
              <Badge tone="brand">{a.by_category.first_week?.percent ?? 0}%</Badge>
            </div>
            <div className="divide-y divide-slate-100">
              {byCat('first_week').map((t) => (
                <ChecklistRow key={t.id} task={t} editable={editable} onToggle={() => toggle(t)} busy={updateTask.isPending} />
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ---------- small helpers ---------- */
function Mini({ label, value, icon, tone }: { label: string; value: React.ReactNode; icon: string; tone: any }) {
  const tones: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600',
    amber: 'bg-amber-50 text-amber-600',
    green: 'bg-emerald-50 text-emerald-600',
    brand: 'bg-brand-50 text-brand-600',
    red: 'bg-rose-50 text-rose-600',
    slate: 'bg-slate-100 text-slate-500',
  };
  return (
    <Card className="flex items-center gap-3 py-3">
      <div className={`flex h-10 w-10 items-center justify-center rounded-lg text-base ${tones[tone]}`}>{icon}</div>
      <div>
        <div className="text-lg font-bold leading-tight text-ink">{value}</div>
        <div className="text-xs text-slate-500">{label}</div>
      </div>
    </Card>
  );
}

function ChecklistInline({ task }: { task: OnboardingTask }) {
  return (
    <div className="flex items-center gap-3">
      <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${DONE(task.status) ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>
        {DONE(task.status) ? '✓' : '○'}
      </span>
      <div>
        <div className={`text-sm ${DONE(task.status) ? 'text-slate-400 line-through' : 'text-slate-700'}`}>{task.title}</div>
        {task.assignee && <div className="text-[11px] text-slate-400">{task.assignee}</div>}
      </div>
    </div>
  );
}

function ChecklistRow({
  task,
  editable,
  onToggle,
  busy,
}: {
  task: OnboardingTask;
  editable: boolean;
  onToggle: () => void;
  busy: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-1 py-3">
      <ChecklistInline task={task} />
      <div className="flex items-center gap-2">
        {task.due_date && <span className="text-[11px] text-slate-400">due {task.due_date}</span>}
        <button
          disabled={!editable || busy}
          onClick={onToggle}
          className={`badge ${DONE(task.status) ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500 hover:bg-blue-100 hover:text-blue-700'}`}
        >
          {DONE(task.status) ? 'Done ✓' : 'Mark done'}
        </button>
      </div>
    </div>
  );
}
