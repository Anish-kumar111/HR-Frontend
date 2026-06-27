import { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { Button, Loading, Spinner } from '../../components/ui';
import type { Company, ParsedResume, PublicJob } from '../../types';

interface JobData {
  company: Company;
  job: PublicJob;
}

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  linkedin_url: '',
  portfolio_url: '',
  cover_note: '',
};

export default function CareersJob() {
  const { slug, jobId } = useParams();
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [resume, setResume] = useState<{
    url: string;
    filename: string;
    data: ParsedResume | null;
  } | null>(null);
  const [parsing, setParsing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const { data, isLoading, isError } = useQuery<JobData>({
    queryKey: ['careers-job', slug, jobId],
    queryFn: async () => (await api.get(`/careers/${slug}/jobs/${jobId}`)).data,
  });

  if (isLoading) return <Loading label="Loading role…" />;
  if (isError || !data)
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-3 text-slate-400">
        This role is no longer available.
        <Link to={`/careers/${slug}`} className="text-blue-600 hover:underline">
          ← Back to careers
        </Link>
      </div>
    );

  const { company, job } = data;
  const color = company.brand_color || '#2563eb';

  async function onResumeSelected(file: File) {
    setError('');
    setParsing(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const { data: res } = await api.post(`/careers/${slug}/parse-resume`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const p: ParsedResume = res.parsed;
      setResume({ url: res.resume_url, filename: res.resume_filename, data: p });
      // Prefill any empty fields from the parsed resume.
      setForm((f) => ({
        ...f,
        name: f.name || p.name || '',
        email: f.email || p.email || '',
        phone: f.phone || p.phone || '',
        linkedin_url: f.linkedin_url || p.linkedin_url || '',
        portfolio_url: f.portfolio_url || p.portfolio_url || '',
      }));
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Could not read that file. Use PDF, DOCX or TXT under 5 MB.');
      setResume(null);
    } finally {
      setParsing(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.email.trim()) {
      setError('Name and email are required.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post(`/careers/${slug}/jobs/${jobId}/apply`, {
        ...form,
        resume_url: resume?.url,
        resume_filename: resume?.filename,
        resume_data: resume?.data,
      });
      setSubmitted(true);
    } catch (e: any) {
      setError(e?.response?.data?.detail?.toString() || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="card max-w-md p-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl">
            ✅
          </div>
          <h1 className="text-2xl font-bold">Application submitted!</h1>
          <p className="mt-2 text-slate-600">
            Thanks {form.name.split(' ')[0]} — your application for <b>{job.title}</b> at{' '}
            {company.name} has been received. The team will be in touch.
          </p>
          <Link to={`/careers/${slug}`} className="btn-primary mt-6" style={{ background: color }}>
            View more roles
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="text-white" style={{ background: `linear-gradient(135deg, ${color}, #1e293b)` }}>
        <div className="mx-auto max-w-4xl px-6 py-10">
          <Link to={`/careers/${slug}`} className="text-sm text-white/80 hover:text-white">
            ← {company.name} Careers
          </Link>
          <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl">{job.title}</h1>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/85">
            <span>🗂️ {job.department}</span>
            {job.location && <span>📍 {job.location}</span>}
            <span className="capitalize">⏱️ {job.employment_type.replace('_', ' ')}</span>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-4xl gap-8 px-6 py-10 lg:grid-cols-5">
        {/* Job description */}
        <section className="lg:col-span-3">
          {job.description && (
            <div className="card p-6">
              <h2 className="mb-2 text-lg font-semibold">About the role</h2>
              <p className="whitespace-pre-wrap text-sm text-slate-600">{job.description}</p>
            </div>
          )}
          {job.requirements && (
            <div className="card mt-4 p-6">
              <h2 className="mb-2 text-lg font-semibold">What we're looking for</h2>
              <p className="whitespace-pre-wrap text-sm text-slate-600">{job.requirements}</p>
            </div>
          )}
        </section>

        {/* Apply form */}
        <section className="lg:col-span-2">
          <form onSubmit={submit} className="card sticky top-6 space-y-4 p-6">
            <h2 className="text-lg font-semibold">Apply now</h2>

            {/* Resume upload + parse */}
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Resume</label>
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onResumeSelected(f);
                }}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={parsing}
                className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 px-3 py-4 text-sm text-slate-500 transition hover:border-blue-400 hover:bg-blue-50"
              >
                {parsing ? (
                  <>
                    <Spinner className="h-4 w-4" /> Reading resume…
                  </>
                ) : resume ? (
                  <span className="text-emerald-600">📄 {resume.filename.split('_').pop()} · re-upload</span>
                ) : (
                  <>📎 Upload resume to auto-fill (PDF, DOCX, TXT)</>
                )}
              </button>
              {resume?.data?.skills && resume.data.skills.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {resume.data.skills.slice(0, 8).map((s) => (
                    <span key={s} className="badge bg-blue-50 capitalize text-blue-600">{s}</span>
                  ))}
                </div>
              )}
            </div>

            {(
              [
                ['name', 'Full name *', 'text'],
                ['email', 'Email *', 'email'],
                ['phone', 'Phone', 'tel'],
                ['linkedin_url', 'LinkedIn URL', 'url'],
                ['portfolio_url', 'Portfolio URL', 'url'],
              ] as const
            ).map(([key, label, type]) => (
              <div key={key}>
                <label className="mb-1 block text-sm font-medium text-slate-700">{label}</label>
                <input
                  className="input"
                  type={type}
                  value={(form as any)[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                />
              </div>
            ))}

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Cover note</label>
              <textarea
                className="input"
                rows={3}
                value={form.cover_note}
                onChange={(e) => setForm({ ...form, cover_note: e.target.value })}
              />
            </div>

            {error && <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</div>}

            <Button type="submit" loading={submitting} className="w-full" style={{ background: color }}>
              Submit application
            </Button>
            <p className="text-center text-xs text-slate-400">
              By applying you agree to {company.name}'s candidate privacy policy.
            </p>
          </form>
        </section>
      </main>
    </div>
  );
}
