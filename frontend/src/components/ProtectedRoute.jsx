import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        minHeight: '100vh', background: 'var(--bg)', color: 'var(--text2)',
        fontFamily: 'var(--font-body)', fontSize: 14,
      }}>
        Loading...
      </div>
    );
  }

  // Not logged in — go to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Role not allowed — go to unauthorized
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;