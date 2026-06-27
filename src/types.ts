export type HRRole =
  | 'admin'
  | 'hrbp'
  | 'talent_acquisition'
  | 'learning_dev'
  | 'performance'
  | 'comp_benefits'
  | 'employee_relations'
  | 'hr_ops'
  | 'payroll'
  | 'dei'
  | 'employee';

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: HRRole;
  is_active: boolean;
  tenant_id?: number | null;
  tenant_slug?: string | null;
  tenant_name?: string | null;
}

/* ---------- Careers portal ---------- */
export interface Company {
  name: string;
  slug: string;
  website?: string | null;
  industry?: string | null;
  location?: string | null;
  about?: string | null;
  careers_headline?: string | null;
  logo_url?: string | null;
  brand_color: string;
}

export interface PublicJob {
  id: number;
  title: string;
  department: string;
  location?: string | null;
  employment_type: string;
  description?: string | null;
  requirements?: string | null;
  created_at: string;
}

export interface ParsedResume {
  name: string;
  email: string;
  phone: string;
  linkedin_url: string;
  portfolio_url: string;
  skills: string[];
  experience: { company?: string; title?: string; years?: number }[];
  education: { degree?: string; institution?: string; year?: number }[];
  total_experience_years: number;
  summary: string;
}

export type ApplicantStatus =
  | 'new'
  | 'reviewing'
  | 'shortlisted'
  | 'interview'
  | 'rejected'
  | 'hired';

export interface Applicant {
  id: number;
  tenant_id: number;
  job_id: number;
  name: string;
  email: string;
  phone?: string | null;
  linkedin_url?: string | null;
  portfolio_url?: string | null;
  resume_url?: string | null;
  resume_filename?: string | null;
  resume_data?: ParsedResume | null;
  cover_note?: string | null;
  source: string;
  status: ApplicantStatus;
  created_at: string;
}

export interface Employee {
  id: number;
  employee_code: string;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  phone?: string | null;
  department: string;
  title: string;
  location?: string | null;
  status: 'active' | 'on_leave' | 'terminated' | 'probation';
  hire_date?: string | null;
  salary?: number | null;
  manager_id?: number | null;
  gender?: string | null;
}

export interface Job {
  id: number;
  title: string;
  department: string;
  location?: string | null;
  description?: string | null;
  requirements?: string | null;
  status: 'draft' | 'open' | 'on_hold' | 'closed' | 'filled';
  openings: number;
  application_count: number;
  created_at: string;
}

export interface Candidate {
  id: number;
  full_name: string;
  email: string;
  phone?: string | null;
  resume_text?: string | null;
  source?: string | null;
}

export type ApplicationStage =
  | 'applied'
  | 'screening'
  | 'interview'
  | 'offer'
  | 'hired'
  | 'rejected';

export interface Application {
  id: number;
  job_id: number;
  candidate_id: number;
  stage: ApplicationStage;
  ai_score?: number | null;
  ai_summary?: string | null;
  applied_at: string;
  candidate?: Candidate | null;
}

export interface Goal {
  id: number;
  employee_id: number;
  title: string;
  description?: string | null;
  category: string;
  progress: number;
  status: 'not_started' | 'in_progress' | 'at_risk' | 'completed';
  due_date?: string | null;
}

export interface Review {
  id: number;
  cycle_id: number;
  employee_id: number;
  performance_rating?: number | null;
  potential_rating?: number | null;
  strengths?: string | null;
  areas_for_improvement?: string | null;
  manager_comments?: string | null;
  ai_summary?: string | null;
  status: 'draft' | 'submitted' | 'acknowledged' | 'finalized';
}

export interface Overview {
  headcount: number;
  active: number;
  attrition_rate: number;
  open_positions: number;
  open_applications: number;
  hires: number;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

/* ---------- Onboarding ---------- */
export type OnboardingStatus =
  | 'documents'
  | 'approvals'
  | 'provisioning'
  | 'preboarding'
  | 'active'
  | 'completed';

export type TaskCategory = 'document' | 'approval' | 'provisioning' | 'preboarding' | 'first_week';
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'approved' | 'rejected';

export interface OnboardingTask {
  id: number;
  category: TaskCategory;
  group: string;
  title: string;
  status: TaskStatus;
  assignee?: string | null;
  comment?: string | null;
  due_date?: string | null;
  order_index: number;
  updated_at: string;
}

export interface OnboardingSummary {
  id: number;
  employee_id: number;
  employee_name: string;
  title: string;
  department: string;
  status: OnboardingStatus;
  joining_date?: string | null;
  overall_completion: number;
  readiness_score: number;
  pending_tasks: number;
}

export interface OnboardingAnalytics {
  overall_completion: number;
  completed_tasks: number;
  total_tasks: number;
  pending_tasks: number;
  blocked_tasks: number;
  upcoming_deadlines: number;
  overdue_tasks: number;
  document_completion: number;
  readiness_score: number;
  by_category: Record<string, { completed: number; total: number; percent: number }>;
}

export interface DocumentCard {
  group: string;
  completed: number;
  total: number;
  percent: number;
}

export interface OnboardingDetail {
  id: number;
  employee: {
    id: number;
    full_name: string;
    email: string;
    phone?: string | null;
    department: string;
    title: string;
    location?: string | null;
    status: string;
    manager_id?: number | null;
  };
  application_id?: number | null;
  reporting_manager_id?: number | null;
  reporting_manager_name?: string | null;
  status: OnboardingStatus;
  joining_date?: string | null;
  welcome_message?: string | null;
  orientation_at?: string | null;
  team?: string | null;
  buddy?: string | null;
  tasks: OnboardingTask[];
  analytics: OnboardingAnalytics;
  document_cards: DocumentCard[];
}

export interface AggregateOnboarding {
  active_onboardings: number;
  avg_completion: number;
  avg_readiness: number;
  total_pending: number;
  upcoming_deadlines: number;
  avg_document_completion: number;
}
