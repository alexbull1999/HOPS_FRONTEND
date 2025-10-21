import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import './index.css'
import App from './App.jsx'
import { msalInstance } from './services/auth'
import { logger } from './utils/logger'

// Create a React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
})

// Store the auth response in a module-level variable to pass to App
// This avoids security issues with sessionStorage
let authResponse = null;

export function getAuthResponse() {
  const response = authResponse;
  authResponse = null; // Clear after reading (single use)
  return response;
}

// Only initialize and render if not in test environment
if (import.meta.env.MODE !== 'test') {
  // TEMPORARY: Debug environment variables
  console.log('=== ENVIRONMENT CHECK ===');
  console.log('MODE:', import.meta.env.MODE);
  console.log('VITE_REDIRECT_URI:', import.meta.env.VITE_REDIRECT_URI);
  console.log('VITE_AAD_CLIENT_ID:', import.meta.env.VITE_AAD_CLIENT_ID);
  console.log('VITE_BACKEND_CLIENT_ID:', import.meta.env.VITE_BACKEND_CLIENT_ID);
  console.log('VITE_API_BASE_URL:', import.meta.env.VITE_API_BASE_URL);
  
  msalInstance.initialize().then(() => {
    logger.log('=== APP STARTING ===');
    logger.log('Current URL:', window.location.href);
    logger.log('Current pathname:', window.location.pathname);
    
    msalInstance.handleRedirectPromise()
      .then((response) => {
        logger.log('=== handleRedirectPromise resolved ===');
        logger.log('Response:', response);
        
        if (response) {
          logger.log('✓ Got auth response from Microsoft');
          logger.log('Account:', response.account.username);
          msalInstance.setActiveAccount(response.account);
          
          // Store response in module variable (more secure than sessionStorage)
          authResponse = response;
          logger.log('✓ Auth response stored in memory');
        } else {
          logger.log('No auth response (normal page load)');
        }
        
        // Render with StrictMode and QueryClientProvider
        const rootElement = document.getElementById('root');
        if (rootElement) {
          createRoot(rootElement).render(
            <StrictMode>
              <QueryClientProvider client={queryClient}>
                <App />
              </QueryClientProvider>
            </StrictMode>,
          );
        }
      })
      .catch((error) => {
        // TEMPORARY: Log full error for debugging in production
        console.error('Error handling redirect:', error);
        console.error('Error name:', error?.name);
        console.error('Error message:', error?.message);
        console.error('Error stack:', error?.stack);
        
        logger.errorProd('Error handling redirect', error);
        const rootElement = document.getElementById('root');
        if (rootElement) {
          createRoot(rootElement).render(
            <StrictMode>
              <QueryClientProvider client={queryClient}>
                <App />
              </QueryClientProvider>
            </StrictMode>,
          );
        }
      });
  });
}