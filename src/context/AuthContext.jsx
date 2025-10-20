import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { MsalProvider } from '@azure/msal-react';
import { msalInstance, loginRequest, getActiveAccount, getAccessToken, logout as msalLogout } from '../services/auth';
import { EventType } from '@azure/msal-browser';
import { clearAuthCookie } from '../services/authExchange';
import { logger } from '../utils/logger';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [account, setAccount] = useState(() => getActiveAccount());
  const [loading, setLoading] = useState(true); // Start as true, will verify on mount
  const [error, setError] = useState(null);

  useEffect(() => {
    logger.log('AuthContext initialized');

    const callbackId = msalInstance.addEventCallback((event) => {
      logger.log('MSAL Event:', event.eventType);
      
      if (event.eventType === EventType.LOGIN_SUCCESS) {
        if (event.payload?.account) {
          logger.log('Login success, setting account:', event.payload.account.username);
          msalInstance.setActiveAccount(event.payload.account);
          setAccount(event.payload.account);
          setError(null); // Clear any previous errors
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
        setError(null);
        // Note: clearAuthCookie is handled in logout function
      }

      if (event.eventType === EventType.ACCOUNT_ADDED || 
          event.eventType === EventType.ACCOUNT_REMOVED) {
        logger.log('Account changed, updating state');
        const updatedAccount = getActiveAccount();
        setAccount(updatedAccount);
      }
    });

    // Initial auth check complete
    setLoading(false);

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
    isAuthenticated: !!account,
    loading,
    error,
    login,
    logout,
    getToken,
  }), [account, loading, error]);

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