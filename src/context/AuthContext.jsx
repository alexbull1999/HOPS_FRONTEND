import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { MsalProvider } from '@azure/msal-react';
import { msalInstance, loginRequest, getActiveAccount, getAccessToken, logout as msalLogout, getCurrentUser } from '../services/auth';
import { EventType } from '@azure/msal-browser';
import { clearAuthCookie } from '../services/authExchange';
import { logger } from '../utils/logger';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [account, setAccount] = useState(() => getActiveAccount());
  const [user, setUser] = useState(null); // Backend user data from /auth/me
  const [loading, setLoading] = useState(true); // Start as true, will verify on mount
  const [error, setError] = useState(null);

  useEffect(() => {
    logger.log('AuthContext initialized');

    // Verify backend authentication on mount (for returning users)
    const initializeAuth = async () => {
      const msalAccount = getActiveAccount();
      
      // Only verify backend auth if:
      // 1. User has MSAL account (logged in before)
      // 2. Not currently in the auth callback flow (let AuthCallback handle that)
      const isInAuthCallback = window.location.pathname === '/auth/callback';
      
      if (msalAccount && !isInAuthCallback) {
        logger.log('MSAL account found, verifying backend authentication...');
        
        try {
          // Check if backend cookie is still valid and get user data
          const backendUser = await getCurrentUser();
          logger.log('✓ Backend authentication verified:', backendUser.email || backendUser.name);
          setUser(backendUser);
          setAccount(msalAccount);
        } catch (error) {
          // Backend cookie invalid or expired (user needs to log in again)
          if (error.response?.status === 403 || error.response?.status === 401) {
            logger.warn('Backend cookie expired, clearing MSAL session');
            
            // Clear MSAL cache to sync state
            try {
              await msalInstance.clearCache();
            } catch (clearError) {
              logger.error('Failed to clear MSAL cache:', clearError);
            }
            
            setAccount(null);
            setUser(null);
          } else {
            // Other error (network, etc.) - keep MSAL session but log error
            logger.error('Error verifying backend auth:', error.message);
            setAccount(msalAccount); // Keep MSAL account, user data will be set on next successful API call
          }
        }
      } else {
        if (isInAuthCallback) {
          logger.log('In auth callback flow, skipping auth verification');
        } else {
          logger.log('No MSAL account found, user needs to log in');
        }
      }
      
      setLoading(false);
    };

    initializeAuth();

    const callbackId = msalInstance.addEventCallback((event) => {
      logger.log('MSAL Event:', event.eventType);
      
      if (event.eventType === EventType.LOGIN_SUCCESS) {
        if (event.payload?.account) {
          logger.log('Login success, setting account:', event.payload.account.username);
          msalInstance.setActiveAccount(event.payload.account);
          setAccount(event.payload.account);
          setError(null); // Clear any previous errors
          // Note: user data will be set in AuthCallback after token exchange
        }
      }
      
      if (event.eventType === EventType.ACQUIRE_TOKEN_SUCCESS) {
        if (event.payload?.account) {
          const currentAccount = msalInstance.getActiveAccount();
          if (!currentAccount) {
            logger.log('Token acquired, setting account:', event.payload.account.username);
            msalInstance.setActiveAccount(event.payload.account);
            setAccount(event.payload.account);
          }
        }
      }
      
      if (event.eventType === EventType.LOGOUT_SUCCESS) {
        logger.log('Logout success');
        setAccount(null);
        setUser(null);
        setError(null);
        // Note: clearAuthCookie is handled in logout function
      }

      if (event.eventType === EventType.ACCOUNT_ADDED || 
          event.eventType === EventType.ACCOUNT_REMOVED) {
        logger.log('Account changed, updating state');
        const updatedAccount = getActiveAccount();
        setAccount(updatedAccount);
        // Note: Don't clear user here - let the auth check handle it
      }
    });

    return () => {
      if (callbackId) {
        msalInstance.removeEventCallback(callbackId);
      }
    };
  }, []); // Empty deps - only run once on mount

  const login = async () => {
    setError(null);
    setLoading(true);
    try {
      await msalInstance.loginRedirect(loginRequest);
    } catch (e) {
      logger.errorProd('Login error', e);
      setError(e);
      setLoading(false);
    }
  };

  const logout = async () => {
    setError(null);
    setLoading(true);
    
    let cookieCleared = false;
    let msalLoggedOut = false;
    
    try {
      // Try to clear cookie first
      await clearAuthCookie();
      cookieCleared = true;
      logger.log('✓ Cookie cleared');
      
      // Then logout from MSAL
      await msalLogout();
      msalLoggedOut = true;
      logger.log('✓ MSAL logout complete');
    } catch (e) {
      logger.errorProd('Logout error', e);
      
      // If cookie clear failed but nothing else happened, show error
      if (!cookieCleared && !msalLoggedOut) {
        setError(e);
        setLoading(false);
        throw e;
      }
      
      // If cookie cleared but MSAL failed, try to continue
      if (cookieCleared && !msalLoggedOut) {
        logger.warn('Cookie cleared but MSAL logout failed - continuing anyway');
        setAccount(null);
        setUser(null);
        setLoading(false);
      }
    }
  };

  const getToken = async (scopes = []) => {
    try {
      return await getAccessToken(scopes);
    } catch (e) {
      logger.errorProd('Get token error', e);
      setError(e);
      throw e;
    }
  };

  const value = useMemo(() => ({
    account,
    user, // Backend user data (email, name, role, trust, etc.)
    isAuthenticated: !!account && !!user, // Both MSAL and backend must be authenticated
    loading,
    error,
    login,
    logout,
    getToken,
    setUser, // Allow updating user data (e.g., after token exchange in AuthCallback)
  }), [account, user, loading, error]);

  return (
    <MsalProvider instance={msalInstance}>
      <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    </MsalProvider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}