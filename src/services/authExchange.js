import { api } from './api';
import { msalInstance } from './auth';
import { logger } from '../utils/logger';

/**
 * Exchange MSAL access token for HttpOnly cookie with Import Service
 * @param {string} accessToken - MSAL access token
 * @returns {Promise<object>} Response from import service
 */
async function exchangeTokenForImportServiceCookie(accessToken) {
  const importServiceUrl = import.meta.env.VITE_IMPORT_SERVICE_URL;
  
  if (!importServiceUrl) {
    logger.warn('Import Service URL not configured, skipping import service cookie exchange');
    return null;
  }

  try {
    logger.log('Exchanging token for Import Service cookie...');
    
    const response = await fetch(`${importServiceUrl}/api/auth/set-cookie`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      credentials: 'include', // CRITICAL: allows cookie to be set
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: response.statusText }));
      
      // If cookie already set, that's okay - we can proceed
      if (response.status === 400 && errorData.detail?.includes('Cookie already set')) {
        logger.log('✓ Import Service cookie already set');
        return { alreadySet: true };
      }
      
      throw new Error(errorData.detail || 'Failed to set Import Service cookie');
    }

    const data = await response.json();
    logger.log('✓ Import Service cookie set successfully');
    return data;
  } catch (error) {
    logger.errorProd('Import Service cookie exchange failed', error);
    // Don't throw - allow main backend to work even if import service fails
    return null;
  }
}

/**
 * Clear ALL MSAL tokens from sessionStorage for security
 * This prevents XSS attacks from stealing tokens and exchanging them for cookies
 * 
 * CRITICAL SECURITY NOTE:
 * Keeping refresh tokens in sessionStorage would allow an attacker to:
 * 1. Get new access tokens using the refresh token
 * 2. Exchange those for HttpOnly cookies by calling /auth/set-token
 * 3. Gain full access to the system
 * 
 * Therefore, we MUST clear ALL tokens, including refresh tokens.
 * 
 * Trade-off: User must re-authenticate when cookies expire (typically 24 hours),
 * but this is acceptable for healthcare applications handling sensitive NHS data.
 */
function clearMsalTokensFromStorage() {
  try {
    logger.log('Clearing ALL MSAL tokens from sessionStorage for security...');
    
    const keysToRemove = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      // Remove ALL MSAL-related data including refresh tokens
      if (key && (
        key.includes('msal.') || 
        key.includes('login.windows.net') ||
        key.includes('login.microsoftonline.com') ||
        key.includes('ciamlogin.com') ||
        key.includes('accesstoken') ||
        key.includes('idtoken') ||
        key.includes('refreshtoken')
      )) {
        keysToRemove.push(key);
      }
    }
    
    keysToRemove.forEach(key => {
      sessionStorage.removeItem(key);
      logger.log(`✓ Removed: ${key}`);
    });
    
    logger.log(`✓ Cleared ALL MSAL data (${keysToRemove.length} items) for maximum security`);
    logger.log('ℹ️  User will need to re-authenticate when cookies expire');
  } catch (error) {
    logger.error('Failed to clear MSAL tokens:', error);
  }
}

/**
 * Exchange the MSAL access token for HTTP-only cookies from BOTH backends
 * After exchange, deletes the token from sessionStorage for security
 * @param {object} authResponse - Optional auth response from MSAL redirect. If not provided, will get from MSAL
 */
export async function exchangeTokenForCookie(authResponse = null) {
  try {
    logger.log('=== Starting token exchange for both backends ===');
    
    let accessToken = null;
    
    // If auth response provided (from redirect), use the access token from it
    if (authResponse && authResponse.accessToken) {
      accessToken = authResponse.accessToken;
      logger.log('✓ Using access token from auth response');
    } else {
      // Otherwise, get access token from MSAL cache
      const account = msalInstance.getActiveAccount();
      if (!account) {
        throw new Error('No active account');
      }

      logger.log('Getting access token from MSAL cache for account:', account.username);
      
      // Import the backend API client ID
      const backendApiClientId = import.meta.env.VITE_BACKEND_CLIENT_ID || 'f11c4c30-e0fe-412c-866e-b54b2a1b53fb';
      
      // Get the access token with backend API scope
      const response = await msalInstance.acquireTokenSilent({
        scopes: [`api://${backendApiClientId}/read:data`],
        account: account,
      });
      
      accessToken = response.accessToken;
      logger.log('✓ Got access token from MSAL cache');
    }

    if (!accessToken) {
      throw new Error('No access token available');
    }

    logger.log('Making API call to main backend at:', api.defaults.baseURL + '/auth/set-token');
    logger.log('Access Token length:', accessToken.length);

    // Exchange with MAIN BACKEND
    const mainBackendResponse = await api.post('/auth/set-token', {}, {
      withCredentials: true,
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    logger.log('✓ Main backend token exchange successful!');
    logger.log('Response:', mainBackendResponse.data);
    
    // Exchange with IMPORT SERVICE (non-blocking if it fails)
    await exchangeTokenForImportServiceCookie(accessToken);
    
    // CRITICAL SECURITY STEP: Delete token from sessionStorage
    // This prevents XSS attacks from stealing the token
    clearMsalTokensFromStorage();
    logger.log('✓ Token deleted from sessionStorage for security');
    
    return mainBackendResponse.data;
  } catch (error) {
    logger.errorProd('Token exchange failed', error);
    logger.error('Error response:', error.response?.data);
    logger.error('Error status:', error.response?.status);
    throw error;
  }
}

/**
 * Verify the auth cookie is valid
 * 
 * NOTE: This function is currently NOT USED because the backend doesn't have
 * a /auth/verify endpoint. If you want to use this, you'll need to implement
 * GET /auth/verify on the backend that returns { "valid": true/false }
 * 
 * For now, we rely on the API interceptor to catch 401 errors on actual
 * API calls, which is simpler and doesn't require an extra endpoint.
 * 
 * @returns {Promise<boolean>} True if cookie is valid, false otherwise
 */
export async function verifyAuthCookie() {
  try {
    logger.log('Verifying auth cookie...');
    const response = await api.get('/auth/verify', {
      withCredentials: true
    });
    logger.log('✓ Auth cookie is valid');
    return response.data.valid === true;
  } catch (error) {
    logger.log('Auth cookie verification failed:', error.response?.status);
    return false;
  }
}

/**
 * Clear the auth cookie on logout
 */
export async function clearAuthCookie() {
  try {
    logger.log('Clearing auth cookie...');
    await api.post('/auth/logout', {}, {
      withCredentials: true
    });
    logger.log('✓ Auth cookie cleared');
  } catch (error) {
    logger.errorProd('Failed to clear auth cookie', error);
    throw error; // Re-throw so caller can handle
  }
}