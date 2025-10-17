import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { msalInstance } from './services/auth'

// Initialize MSAL and handle redirect before rendering
msalInstance.initialize().then(() => {
  // Handle redirect promise on app load
  msalInstance.handleRedirectPromise()
    .then((response) => {
      if (response) {
        // Set the active account after successful redirect
        msalInstance.setActiveAccount(response.account);
      }
      
      // Render app after handling redirect
      createRoot(document.getElementById('root')).render(
        <StrictMode>
          <App />
        </StrictMode>,
      )
    })
    .catch((error) => {
      console.error('Error handling redirect:', error);
      // Still render the app even if there's an error
      createRoot(document.getElementById('root')).render(
        <StrictMode>
          <App />
        </StrictMode>,
      )
    });
});