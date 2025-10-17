import { PublicClientApplication, LogLevel } from '@azure/msal-browser';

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

// Login request - remove the user flow parameter for CIAM
export const loginRequest = {
  scopes: ['openid', 'profile', 'offline_access'],
};

// API scopes - update these with your actual backend API configuration
// Ask your backend cofounder for the exact API scope URIs
export const apiScopes = {
  read: `api://${clientId}/read.data`, // Or use the backend's client ID if different
  write: `api://${clientId}/write.data`,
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
  } catch (error) {
    try {
      const response = await msalInstance.acquireTokenPopup({
        scopes,
      });
      return response.accessToken;
    } catch (popupError) {
      console.error('Failed to acquire token:', popupError);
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
    console.error('Logout failed:', error);
    throw error;
  }
}