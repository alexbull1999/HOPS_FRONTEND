import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ErrorMessage from '../components/common/ErrorMessage';
import { logger } from '../utils/logger';

export default function Login() {
  const { login, loading, error, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // If already authenticated, redirect to dashboard
  // (Token exchange is handled by AuthCallback after Microsoft redirect)
  useEffect(() => {
    if (isAuthenticated) {
      logger.log('Already authenticated, redirecting to dashboard');
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-md w-full space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to HOPS</h1>
          <p className="text-sm text-gray-600">Hospital Operations Performance System</p>
        </div>
        
        <div className="border-t border-gray-200 pt-6">
          <p className="text-sm text-gray-600 mb-4">
            Sign in with your Microsoft account to continue.
          </p>
          
          {error && (
            <div className="mb-4">
              <ErrorMessage>{error?.message || error}</ErrorMessage>
            </div>
          )}
          
          <button
            onClick={login}
            disabled={loading}
            className="w-full rounded-md bg-blue-600 text-white py-3 px-4 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
          >
            {loading ? 'Redirecting to Microsoft...' : 'Sign in with Microsoft'}
          </button>
          
          <p className="text-xs text-gray-500 mt-4 text-center">
            By signing in, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}