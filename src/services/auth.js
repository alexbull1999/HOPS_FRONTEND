import { PublicClientApplication, LogLevel } from '@azure/msal-browser';
import { logger } from '../utils/logger';

const clientId = import.meta.env.VITE_AAD_CLIENT_ID;
const tenantId = import.meta.env.VITE_AAD_TENANT_ID;
const ciamDomain = import.meta.env.VITE_AAD_CIAM_DOMAIN;
const redirectUri = import.meta.env.VITE_REDIRECT_URI;
const postLogoutRedirectUri = import.meta.env.VITE_POST_LOGOUT_REDIRECT_URI;


// For External ID (CIAM), use tenant ID in the authority
export const authority = `https://${ciamDomain}/${tenantId}`;

const msalConfig = {
  auth: {
    clientId,
    authority,
    knownAuthorities: [ciamDomain],
    redirectUri,
    navigateToLoginRequestUrl: false,
  },
  cache: {
    cacheLocation: 'sessionStorage',
    storeAuthStateInCookie: false,
  },
  system: {
    loggerOptions: {
      loggerCallback: (level, message) => {
        if (level === LogLevel.Error) console.error(message);
        else if (level === LogLevel.Warning) console.warn(message);
        else if (level === LogLevel.Info) console.log(message);
      },
      logLevel: LogLevel.Info, // Temporarily set to Info for debugging
      piiLoggingEnabled: false,
    },
  },
};

export const msalInstance = new PublicClientApplication(msalConfig);

// Backend API Client ID - this is the backend's client ID, not the frontend's
const backendApiClientId = import.meta.env.VITE_BACKEND_CLIENT_ID || 'f11c4c30-e0fe-412c-866e-b54b2a1b53fb';

// Login request - request access to the backend API
export const loginRequest = {
  scopes: [
    'openid',
    'profile',
    'offline_access',
    `api://${backendApiClientId}/read:data`, // Backend API scope
  ],
};

// API scopes for accessing the backend
export const apiScopes = {
  default: [`api://${backendApiClientId}/read:data`],
  read: [`api://${backendApiClientId}/read:data`],
  write: [`api://${backendApiClientId}/write:data`],
};

export function getActiveAccount() {
  const current = msalInstance.getActiveAccount();
  if (current) return current;
  const all = msalInstance.getAllAccounts();
  return all && all.length > 0 ? all[0] : null;
}

export async function getAccessToken(scopes = []) {
  try {
    const account = getActiveAccount();
    if (!account) throw new Error('No active account');
    
    const response = await msalInstance.acquireTokenSilent({
      scopes,
      account,
    });
    
    return response.accessToken;
  } catch {
    // Silent token acquisition failed, try popup
    logger.log('Silent token acquisition failed, trying popup');
    try {
      const response = await msalInstance.acquireTokenPopup({
        scopes,
      });
      return response.accessToken;
    } catch (popupError) {
      logger.errorProd('Failed to acquire token via popup', popupError);
      throw popupError;
    }
  }
}

export async function logout() {
  try {
    await msalInstance.logoutRedirect({
      postLogoutRedirectUri
    });
  } catch (error) {
    logger.errorProd('Logout failed', error);
    throw error;
  }
}

/**
 * Get current user information from backend using the HTTP-only cookie
 * This verifies the backend cookie is valid and returns user data
 * @returns {Promise<object>} User object with email, name, role, trust, etc.
 */
export async function getCurrentUser() {
  // Import api here to avoid circular dependency
  const { api } = await import('./api');
  
  try {
    const response = await api.get('/auth/me', {
      withCredentials: true
    });
    
    return response.data;
  } catch (error) {
    logger.log('Failed to get current user:', error.response?.status);
    throw error;
  }
}