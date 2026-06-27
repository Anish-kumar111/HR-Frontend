import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useAuth, canManage } from '../lib/auth';
import { Badge, Button, Card, Loading, Modal, PageHeader } from '../components/ui';
import type { Employee, OnboardingSummary } from '../types';

const STATUS_TONE: Record<string, 'green' | 'amber' | 'red' | 'blue'> = {
  active: 'green',
  on_leave: 'amber',
  probation: 'blue',
  terminated: 'red',
};

const EMPTY = {
  first_name: '',
  last_name: '',
  email: '',
  department: '',
  title: '',
  location: '',
  salary: '',
};

export default function Employees() {
  const { user } = useAuth();
  const editable = canManage(user);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [dept, setDept] = useState('');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ ...EMPTY });

  const { data: employees, isLoading } = useQuery<Employee[]>({
    queryKey: ['employees', q, dept],
    queryFn: async () =>
      (await api.get('/employees', { params: { q: q || undefined, department: dept || undefined } })).data,
  });
  const { data: departments } = useQuery<string[]>({
    queryKey: ['departments'],
    queryFn: async () => (await api.get('/employees/departments')).data,
  });
  const { data: onboardings } = useQuery<OnboardingSummary[]>({
    queryKey: ['onboardings'],
    queryFn: async () => (await api.get('/onboarding')).data,
  });
  const onboardingByEmp = new Map((onboardings ?? []).map((o) => [o.employee_id, o]));

  const create = useMutation({
    mutationFn: async () =>
      (await api.post('/employees', {
        ...form,
        salary: form.salary ? Number(form.salary) : undefined,
      })).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['employees'] });
      setModal(false);
      setForm({ ...EMPTY });
    },
  });

  return (
    <div>
      <PageHeader
        title="Employees"
        subtitle="Your people directory and records."
        action={
          editable && (
            <Button onClick={() => setModal(true)}>+ Add employee</Button>
          )
        }
      />

      <Card className="mb-4 flex flex-wrap gap-3">
        <input
          className="input max-w-xs"
          placeholder="Search name, email, code…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select className="input max-w-xs" value={dept} onChange={(e) => setDept(e.target.value)}>
          <option value="">All departments</option>
          {departments?.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </Card>

      {isLoading ? (
        <Loading />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs uppercase text-slate-400">
                <th className="px-5 py-3">Employee</th>
                <th className="px-5 py-3">Department</th>
                <th className="px-5 py-3">Title</th>
                <th className="px-5 py-3">Location</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Onboarding</th>
              </tr>
            </thead>
            <tbody>
              {employees?.map((e) => (
                <tr key={e.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="px-5 py-3">
                    <div className="font-medium text-ink">{e.full_name}</div>
                    <div className="text-xs text-slate-400">{e.email}</div>
                  </td>
                  <td className="px-5 py-3 text-slate-600">{e.department}</td>
                  <td className="px-5 py-3 text-slate-600">{e.title}</td>
                  <td className="px-5 py-3 text-slate-600">{e.location}</td>
                  <td className="px-5 py-3">
                    <Badge tone={STATUS_TONE[e.status]}>{e.status.replace('_', ' ')}</Badge>
                  </td>
                  <td className="px-5 py-3">
                    {onboardingByEmp.has(e.id) ? (
                      <button
                        onClick={() => navigate(`/app/onboarding/${onboardingByEmp.get(e.id)!.id}`)}
                        className="badge bg-blue-100 text-blue-700 hover:bg-blue-200"
                      >
                        🛫 {onboardingByEmp.get(e.id)!.overall_completion}% →
                      </button>
                    ) : (
                      <span className="text-xs text-slate-300">—</span>
                    )}
                  </td>
                </tr>
              ))}
              {employees?.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-400">
                    No employees found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title="Add employee">
        <div className="grid grid-cols-2 gap-3">
          {(
            [
              ['first_name', 'First name'],
              ['last_name', 'Last name'],
              ['email', 'Email'],
              ['department', 'Department'],
              ['title', 'Title'],
              ['location', 'Location'],
              ['salary', 'Salary'],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className={key === 'email' ? 'col-span-2' : ''}>
              <label className="mb-1 block text-xs font-medium text-slate-600">{label}</label>
              <input
                className="input"
                value={(form as any)[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              />
            </div>
          ))}
        </div>
        {create.isError && (
          <div className="mt-3 rounded bg-rose-50 px-3 py-2 text-sm text-rose-600">
            Could not save. Check the fields and try again.
          </div>
        )}
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setModal(false)}>
            Cancel
          </Button>
          <Button onClick={() => create.mutate()} loading={create.isPending}>
            Save employee
          </Button>
        </div>
      </Modal>
    </div>
  );
}
