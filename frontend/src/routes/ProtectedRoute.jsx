import { Navigate, Outlet } from 'react-router-dom';
import useAuthStore from '../store/authStore.js';

export function ProtectedRoute({ adminOnly = false, developerOnly = false }) {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user?.role !== 'admin') {
    return <Navigate to="/home" replace />;
  }

  if (developerOnly && user?.role !== 'developer' && user?.role !== 'admin') {
    return <Navigate to="/home" replace />;
  }

  return <Outlet />;
}

export function PublicOnlyRoute() {
  const { isAuthenticated } = useAuthStore();

  if (isAuthenticated) {
    return <Navigate to="/home" replace />;
  }

  return <Outlet />;
}
