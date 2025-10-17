import axios from 'axios';
import { getAccessToken, apiScopes } from './auth';

const baseURL = import.meta.env.VITE_API_BASE_URL;

export const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token to requests
api.interceptors.request.use(async (config) => {
  try {
    const token = await getAccessToken([apiScopes.read, apiScopes.write]);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (error) {
    console.warn('Failed to get access token:', error);
    // Don't block the request, let the backend handle auth
  }
  return config;
});

// Handle 401 responses by clearing tokens and redirecting to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, redirect to login
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
