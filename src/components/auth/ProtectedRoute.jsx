import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { logger } from '../../utils/logger';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading, needsTrustSelection } = useAuth();
  const location = useLocation();

  // Show loading while checking MSAL authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="space-y-3">
          <div className="text-gray-700 text-center">Verifying authentication...</div>
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </div>
    );
  }
  
  // Not authenticated via MSAL - redirect to login
  if (!isAuthenticated) {
    logger.log('Not authenticated - redirecting to login');
    return <Navigate to="/login" replace />;
  }
  
  // Check if user needs to select a trust (multi-trust users)
  // Don't redirect if already on trust-selector page
  if (needsTrustSelection && location.pathname !== '/trust-selector') {
    logger.log('User needs to select trust - redirecting to trust selector');
    return <Navigate to="/trust-selector" replace />;
  }
  
  // Authenticated via MSAL - render protected content
  // Note: If backend cookie is invalid, API calls will return 401
  // and the API interceptor will redirect to login
  return children;
}