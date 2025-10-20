import { api } from './api';
import { msalInstance } from './auth';
import { logger } from '../utils/logger';

/**
 * Exchange the MSAL access token for an HTTP-only cookie from the backend
 * @param {object} authResponse - Optional auth response from MSAL redirect. If not provided, will get from MSAL
 */
export async function exchangeTokenForCookie(authResponse = null) {
  try {
    logger.log('=== Starting token exchange ===');
    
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

    logger.log('Making API call to backend at:', api.defaults.baseURL + '/auth/set-token');
    logger.log('Access Token length:', accessToken.length);

    const response = await api.post('/auth/set-token', {}, {
      withCredentials: true,
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    logger.log('✓ Token exchange successful!');
    logger.log('Response:', response.data);
    
    return response.data;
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