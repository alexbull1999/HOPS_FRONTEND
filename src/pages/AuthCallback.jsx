import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { exchangeTokenForCookie } from '../services/authExchange';
import { getCurrentUser } from '../services/auth';
import { getAuthResponse } from '../main';
import { logger } from '../utils/logger';
import ErrorMessage from '../components/common/ErrorMessage';

export default function AuthCallback() {
  const navigate = useNavigate();
  const { isAuthenticated, setUser } = useAuth();
  const hasProcessed = useRef(false);
  const [error, setError] = useState(null);
  const [isProcessing, setIsProcessing] = useState(true);

  useEffect(() => {
    // Skip if we've already processed in this session
    if (hasProcessed.current) {
      logger.log('Already processed auth callback, skipping');
      return;
    }

    logger.log('=== AuthCallback mounted ===');
    logger.log('isAuthenticated from context:', isAuthenticated);
    
    // Mark as processed immediately to prevent double-call in StrictMode
    hasProcessed.current = true;
    
    const processAuth = async () => {
      try {
        // Get the auth response from main.jsx (more secure than sessionStorage)
        const authResponse = getAuthResponse();
        
        if (!authResponse) {
          logger.warn('No auth response found');
          navigate('/login', { replace: true });
          return;
        }

        logger.log('Processing auth response for:', authResponse.account.username);
        
        // Exchange token for cookie using the access token from the response
        // The backend returns the user data in the response
        const tokenExchangeResponse = await exchangeTokenForCookie(authResponse);
        logger.log('✓ Token exchange successful');
        
        // Use the user data from the token exchange response
        // The backend returns: { message: '...', user: {...} }
        if (tokenExchangeResponse?.user) {
          logger.log('✓ User data received from token exchange:', tokenExchangeResponse.user.email || tokenExchangeResponse.user.name);
          setUser(tokenExchangeResponse.user);
        } else {
          // Fallback: if no user in response, call /auth/me
          logger.log('No user data in response, calling /auth/me...');
          try {
            const user = await getCurrentUser();
            logger.log('✓ Backend authentication verified:', user.email || user.name);
            setUser(user);
          } catch (fallbackError) {
            // If /auth/me fails, we still have the MSAL account, so continue
            logger.warn('Failed to get user data, but continuing to dashboard');
            logger.log('Fallback error:', fallbackError.message);
          }
        }
        
        logger.log('✓ Authentication complete - navigating to dashboard');
        
        // Navigate immediately - no artificial delay needed
        navigate('/dashboard', { replace: true });
        
      } catch (error) {
        logger.errorProd('Auth callback failed', error);
        
        // Set error and allow user to retry or go back to login
        setError(error.response?.data?.message || error.message || 'Authentication failed');
        setIsProcessing(false);
      }
    };

    processAuth();
  }, [navigate, isAuthenticated, setUser]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-gray-50">
        <div className="max-w-md w-full space-y-6">
          <h1 className="text-3xl font-bold text-red-600 tracking-tight">Authentication Failed</h1>
          <ErrorMessage>{error}</ErrorMessage>
          <p className="text-sm text-gray-600 leading-relaxed">
            We couldn't complete your sign-in. This could be due to:
          </p>
          <ul className="text-sm text-gray-600 list-disc list-inside space-y-2">
            <li>Backend server is not responding</li>
            <li>Invalid or expired token</li>
            <li>Network connectivity issues</li>
          </ul>
          <button
            onClick={() => navigate('/login', { replace: true })}
            className="w-full btn-primary"
          >
            Return to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 w-full bg-gray-50">
      <div className="w-full max-w-md space-y-5 text-center">
        <div className="text-xl font-semibold text-gray-900 tracking-tight">
          {isProcessing ? 'Completing sign-in...' : 'Redirecting...'}
        </div>
        <div className="text-sm text-gray-500">
          Please wait while we verify your credentials.
        </div>
      </div>
    </div>
  );
}