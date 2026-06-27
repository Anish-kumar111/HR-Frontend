import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './lib/auth';
import { AppLayout } from './components/Layout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import Recruitment from './pages/Recruitment';
import Performance from './pages/Performance';
import Onboarding from './pages/Onboarding';
import OnboardingDetail from './pages/OnboardingDetail';
import Applicants from './pages/Applicants';
import Assistant from './pages/Assistant';
import CareersHome from './pages/careers/CareersHome';
import CareersJob from './pages/careers/CareersJob';

function Protected({ children }: { children: JSX.Element }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center text-slate-400">Loading…</div>
    );
  }
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      {/* Public careers portal (no auth) */}
      <Route path="/careers/:slug" element={<CareersHome />} />
      <Route path="/careers/:slug/jobs/:jobId" element={<CareersJob />} />
      <Route
        element={
          <Protected>
            <AppLayout />
          </Protected>
        }
      >
        <Route path="/app" element={<Navigate to="/app/dashboard" replace />} />
        <Route path="/app/dashboard" element={<Dashboard />} />
        <Route path="/app/employees" element={<Employees />} />
        <Route path="/app/recruitment" element={<Recruitment />} />
        <Route path="/app/applicants" element={<Applicants />} />
        <Route path="/app/onboarding" element={<Onboarding />} />
        <Route path="/app/onboarding/:id" element={<OnboardingDetail />} />
        <Route path="/app/performance" element={<Performance />} />
        <Route path="/app/assistant" element={<Assistant />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
