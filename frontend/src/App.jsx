import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import WorkflowBuilder from './pages/WorkflowBuilder';
import RuleEngine from './pages/RuleEngine';
import ProcessManager from './pages/ProcessManager';
import MyTasks from './pages/MyTasks';
import Dashboard from './pages/Dashboard';
import LeaveApply from './pages/LeaveApply';
import LeaveApprove from './pages/LeaveApprove';
import Profile from './pages/Profile';
import SubmitRequest from './pages/SubmitRequest';
import MyRequests from './pages/MyRequests';
import UserManagement from './pages/UserManagement';
import ActivityLogs from './pages/ActivityLogs';

const ALL_ROLES = ['Admin', 'Manager', 'Reviewer', 'Employee'];

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>

          {/* Public */}
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Admin only */}
          <Route path="/workflows" element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <WorkflowBuilder />
            </ProtectedRoute>
          } />
          <Route path="/rules" element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <RuleEngine />
            </ProtectedRoute>
          } />
          <Route path="/process" element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <ProcessManager />
            </ProtectedRoute>
          } />
          <Route path="/users" element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <UserManagement />
            </ProtectedRoute>
          } />
          <Route path="/logs" element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <ActivityLogs />
            </ProtectedRoute>
          } />

          {/* All roles */}
          <Route path="/dashboard" element={
            <ProtectedRoute allowedRoles={ALL_ROLES}>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="/tasks" element={
            <ProtectedRoute allowedRoles={ALL_ROLES}>
              <MyTasks />
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute allowedRoles={ALL_ROLES}>
              <Profile />
            </ProtectedRoute>
          } />

          {/* Employee & Reviewer */}
          <Route path="/submit" element={
            <ProtectedRoute allowedRoles={['Employee', 'Reviewer']}>
              <SubmitRequest />
            </ProtectedRoute>
          } />
          <Route path="/my-requests" element={
            <ProtectedRoute allowedRoles={['Employee', 'Reviewer']}>
              <MyRequests />
            </ProtectedRoute>
          } />
          <Route path="/leave" element={
            <ProtectedRoute allowedRoles={['Employee', 'Reviewer']}>
              <LeaveApply />
            </ProtectedRoute>
          } />

          {/* Manager & Admin */}
          <Route path="/leave/approve" element={
            <ProtectedRoute allowedRoles={['Manager', 'Admin']}>
              <LeaveApprove />
            </ProtectedRoute>
          } />

          {/* Unauthorized */}
          <Route path="/unauthorized" element={
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              justifyContent: 'center', minHeight: '100vh',
              background: 'var(--bg)', gap: 16, fontFamily: 'var(--font-body)',
            }}>
              <div style={{ fontSize: 48 }}>🔒</div>
              <h2 style={{
                fontFamily: 'var(--font-display)',
                fontSize: 28, color: 'var(--text)',
              }}>
                Access Denied
              </h2>
              <p style={{ color: 'var(--text2)', fontSize: 14 }}>
                You don't have permission to view this page.
              </p>
              <a href="/dashboard" style={{
                background: 'var(--accent)', color: '#fff',
                padding: '10px 24px', borderRadius: 8,
                textDecoration: 'none', fontSize: 14, fontWeight: 600,
              }}>
                Go to Dashboard
              </a>
            </div>
          } />

          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;