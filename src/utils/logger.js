/**
 * Environment-aware logging utility
 * Only logs in development mode
 */

const isDevelopment = import.meta.env.MODE === 'development';

export const logger = {
  log: (...args) => {
    if (isDevelopment) {
      console.log(...args);
    }
  },
  
  error: (...args) => {
    if (isDevelopment) {
      console.error(...args);
    }
  },
  
  warn: (...args) => {
    if (isDevelopment) {
      console.warn(...args);
    }
  },
  
  info: (...args) => {
    if (isDevelopment) {
      console.info(...args);
    }
  },
  
  // Always log errors in production too, but with less detail
  errorProd: (message, error) => {
    if (isDevelopment) {
      console.error(message, error);
    } else {
      console.error(message); // Only log message, not full error details
    }
  }
};

