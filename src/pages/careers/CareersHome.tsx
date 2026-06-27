import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { Loading } from '../../components/ui';
import type { Company, PublicJob } from '../../types';

interface HomeData {
  company: Company;
  jobs: PublicJob[];
}

export default function CareersHome() {
  const { slug } = useParams();
  const { data, isLoading, isError } = useQuery<HomeData>({
    queryKey: ['careers', slug],
    queryFn: async () => (await api.get(`/careers/${slug}`)).data,
  });

  if (isLoading) return <Loading label="Loading careers…" />;
  if (isError || !data)
    return (
      <div className="flex h-screen items-center justify-center text-slate-400">
        Company not found.
      </div>
    );

  const { company, jobs } = data;
  const color = company.brand_color || '#2563eb';

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero */}
      <header className="text-white" style={{ background: `linear-gradient(135deg, ${color}, #1e293b)` }}>
        <div className="mx-auto max-w-5xl px-6 py-16">
          <div className="flex items-center gap-3 text-sm font-medium opacity-90">
            {company.logo_url ? (
              <img src={company.logo_url} alt="" className="h-9 w-9 rounded-lg" />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/20 font-bold">
                {company.name[0]}
              </div>
            )}
            <span>{company.name} · Careers</span>
          </div>
          <h1 className="mt-6 max-w-2xl text-4xl font-extrabold sm:text-5xl">
            {company.careers_headline || `Join ${company.name}`}
          </h1>
          {company.about && <p className="mt-4 max-w-2xl text-lg text-white/85">{company.about}</p>}
          <div className="mt-6 flex flex-wrap gap-4 text-sm text-white/80">
            {company.industry && <span>🏢 {company.industry}</span>}
            {company.location && <span>📍 {company.location}</span>}
            {company.website && (
              <a href={company.website} className="underline hover:text-white" target="_blank" rel="noreferrer">
                🌐 Website
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Jobs */}
      <main className="mx-auto max-w-5xl px-6 py-12">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-ink">Open positions</h2>
          <span className="text-sm text-slate-500">{jobs.length} role{jobs.length === 1 ? '' : 's'}</span>
        </div>

        {jobs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center text-slate-400">
            No open roles right now. Check back soon!
          </div>
        ) : (
          <div className="space-y-3">
            {jobs.map((job) => (
              <Link
                key={job.id}
                to={`/careers/${slug}/jobs/${job.id}`}
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift"
              >
                <div>
                  <div className="text-lg font-semibold text-ink">{job.title}</div>
                  <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm text-slate-500">
                    <span>🗂️ {job.department}</span>
                    {job.location && <span>📍 {job.location}</span>}
                    <span className="capitalize">⏱️ {job.employment_type.replace('_', ' ')}</span>
                  </div>
                </div>
                <span className="btn-primary shrink-0" style={{ background: color }}>
                  View &amp; apply →
                </span>
              </Link>
            ))}
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 py-8 text-center text-sm text-slate-400">
        Powered by Hauora HR · {company.name}
      </footer>
    </div>
  );
}
