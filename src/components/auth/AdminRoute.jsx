import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { isUserAdmin } from '../../utils/adminHelpers';
import LoadingSpinner from '../common/LoadingSpinner';

/**
 * AdminRoute - Protected route that requires admin privileges
 * Wraps ProtectedRoute functionality and adds admin check
 */
export default function AdminRoute({ children }) {
  const { user, selectedTrustId, loading, isAuthenticated, needsTrustSelection } = useAuth();

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Redirect to trust selector if user needs to select a trust
  if (needsTrustSelection) {
    return <Navigate to="/trust-selector" replace />;
  }

  // Check if user is admin for the selected trust
  const isAdmin = isUserAdmin(user, selectedTrustId);

  // Redirect to dashboard if not admin
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  // User is authenticated and is admin - render children
  return children;
}

