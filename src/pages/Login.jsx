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
    <div className="min-h-screen flex items-center justify-center p-6 bg-gray-50">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-3 tracking-tight">Welcome to Omnia</h1>
          <p className="text-base text-gray-600 font-light">Healthcare Operations Management</p>
        </div>
        
        <div className="card p-8 space-y-6">
          <p className="text-sm text-gray-600 leading-relaxed">
            Sign in with your Microsoft account to continue.
          </p>
          
          {error && (
            <div>
              <ErrorMessage>{error?.message || error}</ErrorMessage>
            </div>
          )}
          
          <button
            onClick={login}
            disabled={loading}
            className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Redirecting to Microsoft...' : 'Sign in with Microsoft'}
          </button>
          
          <p className="text-xs text-gray-500 text-center leading-relaxed">
            By signing in, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}