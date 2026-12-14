import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth, homePath } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

import Login from './pages/Login';
import Register from './pages/Register';

import StudentDashboard from './pages/student/Dashboard';
import StudentJobs from './pages/student/Jobs';
import StudentApplications from './pages/student/Applications';
import StudentProfile from './pages/student/Profile';

import AdminDashboard from './pages/admin/Dashboard';
import AdminStudents from './pages/admin/Students';
import AdminCompanies from './pages/admin/Companies';
import AdminApplications from './pages/admin/Applications';
import JobsManager from './pages/JobsManager';
import Applicants from './pages/Applicants';
import CompanyProfile from './pages/company/Profile';

export default function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={homePath(user.role)} /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to={homePath(user.role)} /> : <Register />} />

      <Route element={<ProtectedRoute roles={['student']} />}>
        <Route element={<Layout />}>
          <Route path="/student" element={<StudentDashboard />} />
          <Route path="/student/jobs" element={<StudentJobs />} />
          <Route path="/student/applications" element={<StudentApplications />} />
          <Route path="/student/profile" element={<StudentProfile />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={['admin']} />}>
        <Route element={<Layout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/students" element={<AdminStudents />} />
          <Route path="/admin/companies" element={<AdminCompanies />} />
          <Route path="/admin/jobs" element={<JobsManager />} />
          <Route path="/admin/jobs/:id" element={<Applicants />} />
          <Route path="/admin/applications" element={<AdminApplications />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={['company']} />}>
        <Route element={<Layout />}>
          <Route path="/company" element={<JobsManager />} />
          <Route path="/company/jobs/:id" element={<Applicants />} />
          <Route path="/company/profile" element={<CompanyProfile />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to={user ? homePath(user.role) : '/login'} replace />} />
    </Routes>
  );
}
