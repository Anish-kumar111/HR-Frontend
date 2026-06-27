import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, fileUrl } from '../lib/api';
import { useAuth, canManage } from '../lib/auth';
import { Badge, Button, Card, Loading, Modal, PageHeader } from '../components/ui';
import type { Applicant, ApplicantStatus, Job } from '../types';

const STATUS: { key: ApplicantStatus; label: string; tone: any }[] = [
  { key: 'new', label: 'New', tone: 'blue' },
  { key: 'reviewing', label: 'Reviewing', tone: 'amber' },
  { key: 'shortlisted', label: 'Shortlisted', tone: 'brand' },
  { key: 'interview', label: 'Interview', tone: 'brand' },
  { key: 'hired', label: 'Hired', tone: 'green' },
  { key: 'rejected', label: 'Rejected', tone: 'red' },
];
const toneOf = (s: ApplicantStatus) => STATUS.find((x) => x.key === s)?.tone ?? 'slate';

export default function Applicants() {
  const { user } = useAuth();
  const editable = canManage(user);
  const qc = useQueryClient();
  const [filter, setFilter] = useState<ApplicantStatus | ''>('');
  const [active, setActive] = useState<Applicant | null>(null);

  const { data: applicants, isLoading } = useQuery<Applicant[]>({
    queryKey: ['applicants', filter],
    queryFn: async () =>
      (await api.get('/applicants', { params: { status: filter || undefined } })).data,
  });
  const { data: jobs } = useQuery<Job[]>({
    queryKey: ['jobs'],
    queryFn: async () => (await api.get('/recruitment/jobs')).data,
  });
  const jobTitle = (id: number) => jobs?.find((j) => j.id === id)?.title ?? `Job #${id}`;

  const setStatus = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: ApplicantStatus }) =>
      (await api.patch(`/applicants/${id}`, { status })).data as Applicant,
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['applicants'] });
      setActive(data);
    },
  });

  const careersUrl = user?.tenant_slug ? `${location.origin}/careers/${user.tenant_slug}` : null;

  return (
    <div>
      <PageHeader
        title="Applicants"
        subtitle="Inbound applications from your public careers portal."
        action={
          careersUrl && (
            <a href={careersUrl} target="_blank" rel="noreferrer" className="btn-secondary">
              🌐 View careers page
            </a>
          )
        }
      />

      {/* status filter pills */}
      <div className="mb-4 flex flex-wrap gap-2">
        <button
          onClick={() => setFilter('')}
          className={`badge ${filter === '' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}
        >
          All
        </button>
        {STATUS.map((s) => (
          <button
            key={s.key}
            onClick={() => setFilter(s.key)}
            className={`badge ${filter === s.key ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <Loading />
      ) : applicants && applicants.length > 0 ? (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs uppercase text-slate-400">
                <th className="px-5 py-3">Applicant</th>
                <th className="px-5 py-3">Applied for</th>
                <th className="px-5 py-3">Experience</th>
                <th className="px-5 py-3">Top skills</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {applicants.map((a) => (
                <tr
                  key={a.id}
                  onClick={() => setActive(a)}
                  className="cursor-pointer border-b border-slate-50 hover:bg-slate-50"
                >
                  <td className="px-5 py-3">
                    <div className="font-medium text-ink">{a.name}</div>
                    <div className="text-xs text-slate-400">{a.email}</div>
                  </td>
                  <td className="px-5 py-3 text-slate-600">{jobTitle(a.job_id)}</td>
                  <td className="px-5 py-3 text-slate-600">
                    {a.resume_data?.total_experience_years
                      ? `${a.resume_data.total_experience_years} yrs`
                      : '—'}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap gap-1">
                      {(a.resume_data?.skills ?? []).slice(0, 3).map((s) => (
                        <span key={s} className="badge bg-slate-100 capitalize text-slate-600">{s}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <Badge tone={toneOf(a.status)}>{a.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : (
        <Card className="py-16 text-center text-slate-400">
          No applicants yet.{' '}
          {careersUrl && (
            <>
              Share your careers page:{' '}
              <a href={careersUrl} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                {careersUrl}
              </a>
            </>
          )}
        </Card>
      )}

      {/* Detail */}
      <Modal open={!!active} onClose={() => setActive(null)} title="Applicant profile">
        {active && (
          <div className="space-y-4">
            <div>
              <div className="text-xl font-semibold">{active.name}</div>
              <div className="text-sm text-slate-500">Applied for {jobTitle(active.job_id)}</div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>✉️ <a className="text-blue-600 hover:underline" href={`mailto:${active.email}`}>{active.email}</a></div>
              {active.phone && <div>📞 {active.phone}</div>}
              {active.linkedin_url && (
                <div>🔗 <a className="text-blue-600 hover:underline" href={active.linkedin_url} target="_blank" rel="noreferrer">LinkedIn</a></div>
              )}
              {active.portfolio_url && (
                <div>🌐 <a className="text-blue-600 hover:underline" href={active.portfolio_url} target="_blank" rel="noreferrer">Portfolio</a></div>
              )}
            </div>

            {active.resume_url && (
              <a href={fileUrl(active.resume_url)} target="_blank" rel="noreferrer" className="btn-secondary inline-flex">
                📄 View resume
              </a>
            )}

            {active.resume_data && (
              <div className="space-y-3 rounded-lg bg-slate-50 p-3 text-sm">
                {active.resume_data.summary && (
                  <p className="text-slate-600">{active.resume_data.summary}</p>
                )}
                {!!active.resume_data.skills?.length && (
                  <div>
                    <div className="mb-1 text-xs font-semibold uppercase text-slate-400">Skills</div>
                    <div className="flex flex-wrap gap-1">
                      {active.resume_data.skills.map((s) => (
                        <span key={s} className="badge bg-blue-100 capitalize text-blue-700">{s}</span>
                      ))}
                    </div>
                  </div>
                )}
                {!!active.resume_data.experience?.length && (
                  <div>
                    <div className="mb-1 text-xs font-semibold uppercase text-slate-400">Experience</div>
                    {active.resume_data.experience.map((x, i) => (
                      <div key={i} className="text-slate-600">
                        • {x.title} {x.company ? `@ ${x.company}` : ''} {x.years ? `(${x.years} yrs)` : ''}
                      </div>
                    ))}
                  </div>
                )}
                {!!active.resume_data.education?.length && (
                  <div>
                    <div className="mb-1 text-xs font-semibold uppercase text-slate-400">Education</div>
                    {active.resume_data.education.map((x, i) => (
                      <div key={i} className="text-slate-600">
                        • {x.degree} {x.institution ? `· ${x.institution}` : ''} {x.year ? `(${x.year})` : ''}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {active.cover_note && (
              <div className="rounded-lg border border-slate-200 p-3 text-sm text-slate-600">
                💬 {active.cover_note}
              </div>
            )}

            {editable && (
              <div>
                <div className="mb-2 text-xs font-semibold uppercase text-slate-400">Update status</div>
                <div className="flex flex-wrap gap-2">
                  {STATUS.map((s) => (
                    <Button
                      key={s.key}
                      variant={active.status === s.key ? 'primary' : 'ghost'}
                      disabled={active.status === s.key || setStatus.isPending}
                      onClick={() => setStatus.mutate({ id: active.id, status: s.key })}
                    >
                      {s.label}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
