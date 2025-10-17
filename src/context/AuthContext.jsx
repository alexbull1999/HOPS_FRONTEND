import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { MsalProvider } from '@azure/msal-react';
import { msalInstance, loginRequest, getActiveAccount, getAccessToken, logout as msalLogout } from '../services/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Get the account after MSAL has been initialized
    const activeAccount = getActiveAccount();
    setAccount(activeAccount);
    setLoading(false);

    // Listen for account changes
    const callbackId = msalInstance.addEventCallback((event) => {
      if (event.eventType === 'msal:loginSuccess' && event.payload.account) {
        msalInstance.setActiveAccount(event.payload.account);
        setAccount(event.payload.account);
      }
      if (event.eventType === 'msal:logoutSuccess') {
        setAccount(null);
      }
    });

    return () => {
      if (callbackId) msalInstance.removeEventCallback(callbackId);
    };
  }, []);

  const login = async () => {
    setError(null);
    setLoading(true);
    try {
      await msalInstance.loginRedirect(loginRequest);
    } catch (e) {
      console.error('Login error:', e);
      setError(e);
      setLoading(false);
    }
  };

  const logout = async () => {
    setError(null);
    setLoading(true);
    try {
      await msalLogout();
    } catch (e) {
      console.error('Logout error:', e);
      setError(e);
      setLoading(false);
    }
  };

  const getToken = async (scopes = []) => {
    try {
      return await getAccessToken(scopes);
    } catch (e) {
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

export function useAuth() {
  return useContext(AuthContext);
}