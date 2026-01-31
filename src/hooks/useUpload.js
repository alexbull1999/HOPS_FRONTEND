import { useMutation, useQuery } from '@tanstack/react-query';
import {
  uploadDemandForecast,
  uploadJobPlanning,
  uploadEPROutpatients,
  uploadEPRTheatres,
  uploadActivityPlanning,
  validateFileWithBackend,
  getUploadHistory,
  DATA_TYPES,
} from '../services/upload';
import { logger } from '../utils/logger';
import { useAuth } from '../context/AuthContext';

/**
 * Hook for uploading files based on data type
 * Handles loading, success, and error states
 * @param {string} dataType - Type of data being uploaded
 * @param {Object} options - Additional options for mutation
 * @returns {Object} Mutation object with mutate, isLoading, isError, isSuccess, etc.
 */
export const useUploadFile = (dataType, options = {}) => {
  const { selectedTrustId } = useAuth();

  return useMutation({
    mutationFn: async ({ file, replaceExisting = false }) => {
      logger.log(`Starting upload for ${dataType}:`, file.name);

      // Route to appropriate upload function based on data type
      switch (dataType) {
        case DATA_TYPES.DEMAND_FORECAST:
          return await uploadDemandForecast(file, replaceExisting);
        
        case DATA_TYPES.JOB_PLANNING:
          // Job Planning requires trust_id (uses import service)
          if (!selectedTrustId) {
            throw new Error('Trust ID is required for Job Planning upload. Please select a trust.');
          }
          return await uploadJobPlanning(file, selectedTrustId);
        
        case DATA_TYPES.EPR_OUTPATIENTS:
          // EPR Outpatients requires trust_id (uses import service)
          if (!selectedTrustId) {
            throw new Error('Trust ID is required for EPR Outpatients upload. Please select a trust.');
          }
          return await uploadEPROutpatients(file, selectedTrustId);
        
        case DATA_TYPES.EPR_THEATRES:
          // EPR Theatres requires trust_id (uses import service)
          if (!selectedTrustId) {
            throw new Error('Trust ID is required for EPR Theatres upload. Please select a trust.');
          }
          return await uploadEPRTheatres(file, selectedTrustId);
        
        case DATA_TYPES.ACTIVITY_PLANNING:
          // Activity Planning requires trust_id (uses import service)
          if (!selectedTrustId) {
            throw new Error('Trust ID is required for Activity Planning upload. Please select a trust.');
          }
          return await uploadActivityPlanning(file, selectedTrustId);
        
        default:
          throw new Error(`Unknown data type: ${dataType}`);
      }
    },
    onSuccess: (data, variables) => {
      logger.log('Upload successful:', data);
      
      // Call custom onSuccess callback if provided
      if (options.onSuccess) {
        options.onSuccess(data, variables);
      }
    },
    onError: (error, variables) => {
      logger.error('Upload failed:', error);
      
      // Extract error message from response
      const errorMessage = error.response?.data?.error?.message 
        || error.response?.data?.message
        || error.message 
        || 'Upload failed. Please try again.';
      
      logger.error('Error message:', errorMessage);
      
      // Call custom onError callback if provided
      if (options.onError) {
        options.onError(error, variables);
      }
    },
    ...options,
  });
};

/**
 * Hook for validating file with backend before upload
 * Optional - may not be implemented on backend initially
 * @param {Object} options - Additional options for mutation
 * @returns {Object} Mutation object
 */
export const useValidateFile = (options = {}) => {
  return useMutation({
    mutationFn: async ({ file, dataType }) => {
      logger.log(`Validating file for ${dataType}:`, file.name);
      return await validateFileWithBackend(file, dataType);
    },
    onSuccess: (data) => {
      if (data) {
        logger.log('Validation successful:', data);
      } else {
        logger.warn('Backend validation not available');
      }
      
      if (options.onSuccess) {
        options.onSuccess(data);
      }
    },
    onError: (error) => {
      logger.error('Validation failed:', error);
      
      if (options.onError) {
        options.onError(error);
      }
    },
    ...options,
  });
};

/**
 * Hook for fetching upload history
 * @param {Object} options - Additional options for query
 * @returns {Object} Query object with data, isLoading, isError, etc.
 */
export const useUploadHistory = (options = {}) => {
  return useQuery({
    queryKey: ['uploadHistory'],
    queryFn: getUploadHistory,
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
};

/**
 * Helper function to get user-friendly error message from upload error
 * @param {Error} error - Error object from failed upload
 * @returns {string} User-friendly error message
 */
export const getUploadErrorMessage = (error) => {
  // Check for specific error types from backend
  const errorData = error.response?.data?.error;
  
  if (errorData) {
    // Backend provided structured error
    switch (errorData.code) {
      case 'INVALID_FILE_FORMAT':
        return 'The file format is invalid. Please ensure your file is in CSV or Excel format.';
      
      case 'FILE_TOO_LARGE':
        return 'The file is too large. Maximum file size is 500MB.';
      
      case 'MISSING_REQUIRED_COLUMN':
        return `Missing required column: ${errorData.field || 'unknown'}. Please check your file format.`;
      
      case 'INVALID_DATA_TYPE':
        return `Invalid data type in ${errorData.field || 'column'} at row ${errorData.row || 'unknown'}. ${errorData.message || ''}`;
      
      case 'DUPLICATE_RECORD':
        return 'Duplicate records found in the file. Please check your data.';
      
      case 'VALIDATION_ERROR':
        return errorData.message || 'Data validation failed. Please check your file.';
      
      case 'PROCESSING_ERROR':
        return errorData.message || 'An error occurred while processing your file. Please try again.';
      
      case 'UNAUTHORIZED':
        return 'You are not authorized to upload data. Please log in and try again.';
      
      default:
        return errorData.message || 'Upload failed. Please try again.';
    }
  }
  
  // Network or other errors
  if (error.code === 'ECONNABORTED') {
    return 'Upload timed out. Please check your internet connection and try again.';
  }
  
  if (error.code === 'ERR_NETWORK') {
    return 'Network error. Please check your internet connection.';
  }
  
  if (error.response?.status === 401) {
    return 'Your session has expired. Please log in again.';
  }
  
  if (error.response?.status === 403) {
    return 'You do not have permission to upload data.';
  }
  
  if (error.response?.status === 413) {
    return 'The file is too large to upload.';
  }
  
  if (error.response?.status >= 500) {
    return 'Server error. Please try again later or contact support.';
  }
  
  // Generic fallback
  return error.message || 'An unexpected error occurred. Please try again.';
};

/**
 * Helper function to format upload success summary
 * @param {Object} data - Success response data from backend
 * @returns {Object} Formatted summary for display
 */
export const formatUploadSummary = (data) => {
  if (!data) return null;
  
  return {
    uploadId: data.uploadId,
    processedRows: data.processedRows || 0,
    insertedRows: data.insertedRows || 0,
    skippedRows: data.skippedRows || 0,
    summary: data.summary || {},
    hasWarnings: data.skippedRows > 0,
    successRate: data.processedRows > 0 
      ? Math.round((data.insertedRows / data.processedRows) * 100) 
      : 0,
  };
};

