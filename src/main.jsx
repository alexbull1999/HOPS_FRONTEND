import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { msalInstance } from './services/auth'
import { logger } from './utils/logger'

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
        
        // Render with StrictMode
        const rootElement = document.getElementById('root');
        if (rootElement) {
          createRoot(rootElement).render(
            <StrictMode>
              <App />
            </StrictMode>,
          );
        }
      })
      .catch((error) => {
        logger.errorProd('Error handling redirect', error);
        const rootElement = document.getElementById('root');
        if (rootElement) {
          createRoot(rootElement).render(
            <StrictMode>
              <App />
            </StrictMode>,
          );
        }
      });
  });
}