import axios from 'axios';
import { logger } from '../utils/logger';

const baseURL = import.meta.env.VITE_API_BASE_URL;

export const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Important: send cookies with requests
});

// List of endpoints that should NOT trigger automatic redirect on 401
const AUTH_ENDPOINTS = [
  '/auth/set-token',
  '/auth/logout',
  '/auth/verify',
  '/auth/refresh',
  '/auth/me', // Get current user - used for auth verification
];

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || '';
    
    // Check if this is an auth endpoint
    const isAuthEndpoint = AUTH_ENDPOINTS.some(endpoint => 
      requestUrl.includes(endpoint)
    );
    
    // Only redirect to login for 401 on non-auth endpoints
    if (error.response?.status === 401 && !isAuthEndpoint) {
      logger.warn('401 Unauthorized - redirecting to login');
      logger.log('Failed request URL:', requestUrl);
      
      // Avoid redirect loops - check if we're already on login page
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);