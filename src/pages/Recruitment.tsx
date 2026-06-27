import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useAuth, canManage } from '../lib/auth';
import { Badge, Button, Card, Loading, Modal, PageHeader } from '../components/ui';
import type { Application, Candidate, Job } from '../types';

const STAGES: { key: Application['stage']; label: string; tone: any }[] = [
  { key: 'applied', label: 'Applied', tone: 'slate' },
  { key: 'screening', label: 'Screening', tone: 'blue' },
  { key: 'interview', label: 'Interview', tone: 'brand' },
  { key: 'offer', label: 'Offer', tone: 'amber' },
  { key: 'hired', label: 'Hired', tone: 'green' },
];

function scoreTone(score?: number | null) {
  if (score == null) return 'slate';
  if (score >= 80) return 'green';
  if (score >= 60) return 'amber';
  return 'red';
}

export default function Recruitment() {
  const { user } = useAuth();
  const editable = canManage(user);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [detail, setDetail] = useState<Application | null>(null);

  const { data: apps, isLoading } = useQuery<Application[]>({
    queryKey: ['applications'],
    queryFn: async () => (await api.get('/recruitment/applications')).data,
  });
  const { data: jobs } = useQuery<Job[]>({
    queryKey: ['jobs'],
    queryFn: async () => (await api.get('/recruitment/jobs')).data,
  });
  const { data: candidates } = useQuery<Candidate[]>({
    queryKey: ['candidates'],
    queryFn: async () => (await api.get('/recruitment/candidates')).data,
  });

  const candidateName = (id: number) => candidates?.find((c) => c.id === id)?.full_name ?? `#${id}`;
  const jobTitle = (id: number) => jobs?.find((j) => j.id === id)?.title ?? `Job #${id}`;

  const screen = useMutation({
    mutationFn: async (appId: number) =>
      (await api.post(`/recruitment/applications/${appId}/screen`)).data as Application,
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['applications'] });
      setDetail(data);
    },
  });

  const moveStage = useMutation({
    mutationFn: async ({ id, stage }: { id: number; stage: Application['stage'] }) =>
      (await api.patch(`/recruitment/applications/${id}/stage`, { stage })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['applications'] }),
  });

  const hire = useMutation({
    mutationFn: async (appId: number) =>
      (await api.post(`/recruitment/applications/${appId}/hire`)).data as { onboarding_id: number },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['applications'] });
      qc.invalidateQueries({ queryKey: ['onboardings'] });
      navigate(`/app/onboarding/${data.onboarding_id}`);
    },
  });

  const careersUrl = user?.tenant_slug ? `${location.origin}/careers/${user.tenant_slug}` : null;

  if (isLoading) return <Loading label="Loading pipeline…" />;

  const openRoles = jobs?.filter((j) => j.status === 'open').length ?? 0;

  return (
    <div>
      <PageHeader
        title="Recruitment"
        subtitle={`${apps?.length ?? 0} applications across ${openRoles} open roles. AI screening included.`}
      />

      {careersUrl && (
        <Card className="mb-5 flex flex-wrap items-center justify-between gap-3 border-l-4 border-blue-500 bg-blue-50/50">
          <div>
            <div className="text-sm font-semibold text-ink">🌐 Your public careers page is live</div>
            <a href={careersUrl} target="_blank" rel="noreferrer" className="text-sm text-blue-600 hover:underline">
              {careersUrl}
            </a>
            <p className="text-xs text-slate-500">Open jobs are published here automatically. Share it to collect applicants.</p>
          </div>
          <div className="flex gap-2">
            <button className="btn-secondary" onClick={() => navigator.clipboard?.writeText(careersUrl)}>
              Copy link
            </button>
            <a href={careersUrl} target="_blank" rel="noreferrer" className="btn-primary">
              Open
            </a>
          </div>
        </Card>
      )}

      <div className="grid gap-4 overflow-x-auto pb-2 lg:grid-cols-5">
        {STAGES.map((stage) => {
          const items = apps?.filter((a) => a.stage === stage.key) ?? [];
          return (
            <div key={stage.key} className="min-w-[230px]">
              <div className="mb-2 flex items-center justify-between px-1">
                <span className="text-sm font-semibold text-slate-700">{stage.label}</span>
                <Badge tone={stage.tone}>{items.length}</Badge>
              </div>
              <div className="space-y-3">
                {items.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => setDetail(a)}
                    className="card w-full p-3 text-left transition hover:shadow-lift"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-medium text-ink">{candidateName(a.candidate_id)}</span>
                      {a.ai_score != null && (
                        <Badge tone={scoreTone(a.ai_score)}>{a.ai_score}</Badge>
                      )}
                    </div>
                    <div className="mt-1 text-xs text-slate-500">{jobTitle(a.job_id)}</div>
                  </button>
                ))}
                {items.length === 0 && (
                  <div className="rounded-lg border border-dashed border-slate-200 py-6 text-center text-xs text-slate-300">
                    Empty
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={!!detail} onClose={() => setDetail(null)} title="Application">
        {detail && (
          <div className="space-y-4">
            <div>
              <div className="text-lg font-semibold">{candidateName(detail.candidate_id)}</div>
              <div className="text-sm text-slate-500">{jobTitle(detail.job_id)}</div>
            </div>

            <div className="flex items-center gap-3">
              <Badge tone="brand">{detail.stage}</Badge>
              {detail.ai_score != null && (
                <Badge tone={scoreTone(detail.ai_score)}>AI fit: {detail.ai_score}/100</Badge>
              )}
            </div>

            {detail.ai_summary ? (
              <div className="rounded-lg bg-slate-50 p-3 text-sm">
                <div className="mb-1 font-medium text-brand-700">✨ AI screening</div>
                <pre className="whitespace-pre-wrap font-sans text-slate-600">{detail.ai_summary}</pre>
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-slate-200 p-3 text-sm text-slate-400">
                Not screened yet.
              </div>
            )}

            {editable && (
              <>
                {/* Hire → convert to employee + onboarding */}
                {detail.stage === 'hired' ? (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
                    <div className="mb-2 text-sm font-medium text-emerald-700">
                      ✅ Candidate hired — onboarding{detail.ai_summary ? '' : ''} ready.
                    </div>
                    <Button onClick={() => hire.mutate(detail.id)} loading={hire.isPending}>
                      🛫 Open onboarding
                    </Button>
                  </div>
                ) : (
                  <div className="rounded-lg border border-brand-100 bg-brand-50 p-3">
                    <div className="mb-2 text-sm text-slate-600">
                      Ready to make an offer? Hiring converts this candidate into an employee and
                      starts their onboarding checklist.
                    </div>
                    <Button onClick={() => hire.mutate(detail.id)} loading={hire.isPending}>
                      ✅ Hire &amp; start onboarding
                    </Button>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    loading={screen.isPending}
                    onClick={() => screen.mutate(detail.id)}
                  >
                    ✨ {detail.ai_summary ? 'Re-screen' : 'AI screen'}
                  </Button>
                  {STAGES.map((s) => (
                    <Button
                      key={s.key}
                      variant="ghost"
                      disabled={s.key === detail.stage}
                      onClick={() => {
                        moveStage.mutate({ id: detail.id, stage: s.key });
                        setDetail({ ...detail, stage: s.key });
                      }}
                    >
                      → {s.label}
                    </Button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
