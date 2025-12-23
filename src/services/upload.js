import { api } from './api';
import { logger } from '../utils/logger';

/**
 * Upload Service
 * Handles file uploads for different data types in Omnia
 * Supports: Demand Forecasting, Job Planning (Format 1 & 2), EPR Outpatients, EPR Theatres
 */

/**
 * Data type constants for uploads
 */
export const DATA_TYPES = {
  DEMAND_FORECAST: 'demand-forecast',
  JOB_PLANNING_FORMAT_1: 'job-planning-format-1',
  JOB_PLANNING_FORMAT_2: 'job-planning-format-2',
  EPR_OUTPATIENTS: 'epr-outpatients',
  EPR_THEATRES: 'epr-theatres',
  ACTIVITY_PLANNING: 'activity-planning',
};

/**
 * Expected column headers for each data type
 * Used for client-side validation (warnings only)
 */
export const EXPECTED_COLUMNS = {
  [DATA_TYPES.DEMAND_FORECAST]: [
    'CalMonthYear',
    'FiscalYear',
    'TreatmentFunctionCode',
    'TreatmentFunction',
    'Directorate',
    'POD1',
    'POD2',
    'POD Name',
    'Value',
    'Measure',
  ],
  [DATA_TYPES.JOB_PLANNING_FORMAT_1]: [
    'Consultant',
    'Specialty',
    'Grade',
    'Group',
    'Appointment',
    'Contract Type',
    'Due Date',
    'Status',
    'Status Date',
    'Start Date',
    'End Date',
    'Attending/Working Weeks',
    'Clinical Care Admin',
    'Case Discussions',
    'Advice and Referrals',
    'Clinical Diagnostic Work',
    'Emergency Department',
    'Emergency Duties',
    'MDT Meetings',
    'Operating Sessions',
    'Outpatient Activities',
    'Public Health Duties',
    'Unit Based Work',
    'Ward Rounds',
    'Travel DCC',
    'Other DCC',
    'Appraiser Duties',
    'Audit',
    'Clinical Governance',
    'Clinical Management',
    'CPD',
    'EPA Education & Training',
    'Management',
    'Quality Improvement',
    'Research',
    'RPA Research',
    'Travel SPA',
    'Other SPA',
    'Advocate Role',
    'Appraisal Role',
    'Caldicott Guardian',
    'Clinical Audit',
    'Clinical Governance',
    'Directorate Lead Role',
    'Director Role',
    'EPA Education & Training Roles',
    'Guardian of Safe Working Hours',
    'Lead Clinician Role',
    'RPA Research Roles',
    'Travel ANR',
    'Other ANR',
  ],
  [DATA_TYPES.JOB_PLANNING_FORMAT_2]: [
    'Consultant',
    'Specialty',
    'Grade',
    'Group',
    'Appointment',
    'Contract Type',
    'Due Date',
    'Status',
    'Status Date',
    'Start Date',
    'End Date',
    'Attending/Working Weeks',
    'Activity Specialty',
    'Site',
    'Category',
    'Type',
    'Activity',
    'Variant',
    'Type of Working',
    'On-Call Category',
    'On-Call Supplement',
    'Start Date',
    'End Date',
    'Start Time',
    'End Time',
    'Schedule Type',
    'Cycle Type',
    'Cycle Length',
    'Weeks',
    'Months',
    'Month Weeks',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
    'Activity Length',
    'Rota Frequency',
    'Activity Starts On',
    'Week Days',
    'Weekend Days',
    'Non-Working Days',
    'Occurrences',
    'WW/52',
    'Core/APA/ATC',
    'Protected?',
    'Prospective Cover?',
    'PAs per Week',
    'Hours per Week',
  ],
  [DATA_TYPES.EPR_OUTPATIENTS]: [
    'speciality / TFC',
    'Consultant',
    'Resource code',
    'Clinic',
    'Clinic_2',
    'Appointment_Type',
    'Appointment Date and Time',
    'Day of the week',
    'Time of Day',
    'Appointment Status',
    'Virtual Appointment or Face to Face',
    'New or Follow Up',
    'Cancellation Date',
    'Cancellation Reason',
    'Clinic Day ID',
    'Total Appointments per Clinic',
    'Total Cancellations per Clinic',
    'Total DNA',
    'Total New',
    'Total Follow-Up',
    'Fully Cancelled',
  ],
  [DATA_TYPES.EPR_THEATRES]: [
    'Treatment Function Code',
    'Treatment Function Name',
    'Session Type',
    'Session Date',
    'Session Code',
    'Session Created Date',
    'Consultant (session owner)',
    'Consultant (responsible)',
    'CONSULTANT SURGEON Present',
    'Session Planned Start Time',
    'Session Actual Start Time',
    'Session Delay Reasons',
    'Session Planned End Time',
    'Session Actual End Time',
    'Planned Break Duration',
    'Session Planned Duration',
    'Session Cancelled Flag',
    'Session Cancelled Reason',
    'Session Cancelled Date',
    'Waiting List Initiative Flag',
    'Case booked Date',
    'Pre-op assessment date',
    'Pre-op completed by',
    'Pre-op delivery method',
    'Planned Procedure Description',
    'Planned Procedure Code',
    'Time Event: Into Anaes',
    'Time Event: Induction',
    'Time Event: Into Theatre',
    'Time Event: Incision',
    'Time Event: Closure',
    'Time Event: Out of Theatre',
    'Time Event: Into Recovery',
    'Procedure Abandoned Flag',
    'Primary Anaesthetist Grade',
    'Primary surgeon name',
    'Primary Surgeon Grade',
    'Emergency Case Flag',
    'Procedure Cancelled Flag',
    'Cancellation Date',
    'Cancellation Description',
    'Cancellation Type',
    'Private Patient',
    'Operation Type NHS or Private',
    'Admission Type',
    'Definitive Anaesthetic',
    'Supplemental Anaesthetic',
    'Case_Surgical Case Specialty',
    'Primary OPCS Code',
    'OPCS Code 2',
    'OPCS Code 3',
    'OPCS Code 4',
  ],
  [DATA_TYPES.ACTIVITY_PLANNING]: [
    'Cal Month/Year',      // Date in MM/DD/YYYY format
    'Fiscal Year',         // Integer (e.g., 2024)
    'Treatment/Function',  // Specialty code (e.g., "100")
    'Treatment/Function.1', // Specialty name (e.g., "General Surgery")
    'POD1',                // Metric code (e.g., "EM10a", "EM32")
    'Value',               // Integer value
  ],
};

/**
 * Data type display information for UI
 */
export const DATA_TYPE_INFO = {
  [DATA_TYPES.DEMAND_FORECAST]: {
    label: 'Demand Forecasting Data',
    description: '1-year and 5-year demand projections by specialty',
    frequency: 'Annual (with periodic updates)',
    columnCount: EXPECTED_COLUMNS[DATA_TYPES.DEMAND_FORECAST].length,
  },
  [DATA_TYPES.JOB_PLANNING_FORMAT_1]: {
    label: 'Job Planning - Format 1',
    description: 'Contracted hours by high-level activity category',
    frequency: 'Annual',
    columnCount: EXPECTED_COLUMNS[DATA_TYPES.JOB_PLANNING_FORMAT_1].length,
  },
  [DATA_TYPES.JOB_PLANNING_FORMAT_2]: {
    label: 'Job Planning - Format 2',
    description: 'Contracted hours and occurrence frequency by detailed activity',
    frequency: 'Annual',
    columnCount: EXPECTED_COLUMNS[DATA_TYPES.JOB_PLANNING_FORMAT_2].length,
  },
  [DATA_TYPES.EPR_OUTPATIENTS]: {
    label: 'EPR - Outpatient Data',
    description: 'Outpatient appointments and clinic activity',
    frequency: 'Monthly',
    columnCount: EXPECTED_COLUMNS[DATA_TYPES.EPR_OUTPATIENTS].length,
  },
  [DATA_TYPES.EPR_THEATRES]: {
    label: 'EPR - Theatre Data',
    description: 'Theatre sessions and surgical procedures',
    frequency: 'Monthly',
    columnCount: EXPECTED_COLUMNS[DATA_TYPES.EPR_THEATRES].length,
  },
  [DATA_TYPES.ACTIVITY_PLANNING]: {
    label: 'Activity Planning',
    description: 'Monthly activity plans by specialty and POD metric',
    frequency: 'Monthly',
    columnCount: EXPECTED_COLUMNS[DATA_TYPES.ACTIVITY_PLANNING].length,
    excelOnly: true, // Only Excel files allowed
  },
};

/**
 * Validate file on client side before upload
 * Note: This is minimal validation - backend will do comprehensive validation
 * @param {File} file - File to validate
 * @param {string} dataType - Optional data type for specific validation rules
 * @returns {Object} Validation result with { valid, errors, warnings }
 */
export const validateFileClientSide = (file, dataType = null) => {
  const errors = [];
  const warnings = [];

  // Check file exists
  if (!file) {
    errors.push('No file selected');
    return { valid: false, errors, warnings };
  }

  const fileExtension = file.name.toLowerCase().slice(file.name.lastIndexOf('.'));

  // Check file type - Activity Planning only accepts Excel files
  if (dataType === DATA_TYPES.ACTIVITY_PLANNING) {
    const allowedExtensions = ['.xls', '.xlsx'];
    if (!allowedExtensions.includes(fileExtension)) {
      errors.push(`Invalid file type. Activity Planning only accepts Excel files: ${allowedExtensions.join(', ')}`);
    }
    
    // Check file size (50MB max for Activity Planning)
    const maxSizeBytes = 50 * 1024 * 1024; // 50MB
    if (file.size > maxSizeBytes) {
      errors.push(`File size (${formatFileSize(file.size)}) exceeds maximum allowed size (50MB)`);
    }
  } else {
    // Other data types accept CSV and Excel
    const allowedExtensions = ['.csv', '.xls', '.xlsx'];
    if (!allowedExtensions.includes(fileExtension)) {
      errors.push(`Invalid file type. Allowed types: ${allowedExtensions.join(', ')}`);
    }
    
    // Check file size (500MB max)
    const maxSizeBytes = 500 * 1024 * 1024; // 500MB
    if (file.size > maxSizeBytes) {
      errors.push(`File size (${formatFileSize(file.size)}) exceeds maximum allowed size (500MB)`);
    }
  }

  // Warn about large files
  const warningThreshold = 100 * 1024 * 1024; // 100MB
  if (file.size > warningThreshold) {
    warnings.push(`Large file detected (${formatFileSize(file.size)}). Upload may take several minutes.`);
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
};

/**
 * Format file size for display
 * @param {number} bytes - File size in bytes
 * @returns {string} Formatted file size (e.g., "2.5 MB")
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

/**
 * Upload demand forecasting data
 * @param {File} file - File to upload
 * @param {boolean} replaceExisting - Whether to replace existing data (default: false)
 * @returns {Promise} Response from API
 */
export const uploadDemandForecast = async (file, replaceExisting = false) => {
  logger.log('Uploading demand forecast data:', file.name);
  
  const formData = new FormData();
  formData.append('file', file);
  formData.append('dataType', DATA_TYPES.DEMAND_FORECAST);
  if (replaceExisting) {
    formData.append('replaceExisting', 'true');
  }

  try {
    const response = await api.post('/api/upload/demand-forecast', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    logger.log('Demand forecast upload successful:', response.data);
    return response.data;
  } catch (error) {
    logger.error('Demand forecast upload failed:', error);
    throw error;
  }
};

/**
 * Upload job planning data (Format 1 or 2)
 * @param {File} file - File to upload
 * @param {string} format - Format type (format-1 or format-2)
 * @param {boolean} replaceExisting - Whether to replace existing data
 * @returns {Promise} Response from API
 */
export const uploadJobPlanning = async (file, format, replaceExisting = false) => {
  logger.log(`Uploading job planning data (${format}):`, file.name);
  
  const formData = new FormData();
  formData.append('file', file);
  formData.append('dataType', format === 'format-1' ? DATA_TYPES.JOB_PLANNING_FORMAT_1 : DATA_TYPES.JOB_PLANNING_FORMAT_2);
  formData.append('format', format);
  if (replaceExisting) {
    formData.append('replaceExisting', 'true');
  }

  try {
    const response = await api.post('/api/upload/job-planning', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    logger.log('Job planning upload successful:', response.data);
    return response.data;
  } catch (error) {
    logger.error('Job planning upload failed:', error);
    throw error;
  }
};

/**
 * Upload EPR outpatient data
 * @param {File} file - File to upload
 * @param {boolean} replaceExisting - Whether to replace existing data
 * @returns {Promise} Response from API
 */
export const uploadEPROutpatients = async (file, replaceExisting = false) => {
  logger.log('Uploading EPR outpatient data:', file.name);
  
  const formData = new FormData();
  formData.append('file', file);
  formData.append('dataType', DATA_TYPES.EPR_OUTPATIENTS);
  if (replaceExisting) {
    formData.append('replaceExisting', 'true');
  }

  try {
    const response = await api.post('/api/upload/epr-outpatients', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    logger.log('EPR outpatients upload successful:', response.data);
    return response.data;
  } catch (error) {
    logger.error('EPR outpatients upload failed:', error);
    throw error;
  }
};

/**
 * Upload EPR theatre data
 * @param {File} file - File to upload
 * @param {boolean} replaceExisting - Whether to replace existing data
 * @returns {Promise} Response from API
 */
export const uploadEPRTheatres = async (file, replaceExisting = false) => {
  logger.log('Uploading EPR theatre data:', file.name);
  
  const formData = new FormData();
  formData.append('file', file);
  formData.append('dataType', DATA_TYPES.EPR_THEATRES);
  if (replaceExisting) {
    formData.append('replaceExisting', 'true');
  }

  try {
    const response = await api.post('/api/upload/epr-theatres', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    logger.log('EPR theatres upload successful:', response.data);
    return response.data;
  } catch (error) {
    logger.error('EPR theatres upload failed:', error);
    throw error;
  }
};

/**
 * Upload Activity Planning data
 * NOTE: This uploads to a SEPARATE import service, not the main backend
 * @param {File} file - Excel file to upload (.xls or .xlsx only)
 * @param {string} trustId - Trust UUID that the data belongs to
 * @returns {Promise} Response from import service
 */
export const uploadActivityPlanning = async (file, trustId) => {
  logger.log('Uploading Activity Planning data:', file.name, 'for trust:', trustId);
  
  // Validate file type (Excel only)
  const fileExtension = file.name.toLowerCase().slice(file.name.lastIndexOf('.'));
  if (!['.xls', '.xlsx'].includes(fileExtension)) {
    throw new Error('Invalid file type. Only Excel files (.xlsx, .xls) are supported for Activity Planning.');
  }

  // Validate file size (50MB max)
  const maxSize = 50 * 1024 * 1024;
  if (file.size > maxSize) {
    throw new Error('File too large. Maximum size is 50MB for Activity Planning.');
  }

  // Validate trust ID
  if (!trustId) {
    throw new Error('Trust ID is required for Activity Planning upload.');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('trust_id', trustId);

  // Get import service URL from environment variable
  const importServiceUrl = import.meta.env.VITE_IMPORT_SERVICE_URL;

  try {
    // Use fetch with cookies for authentication (HttpOnly cookie set during login)
    // NO Authorization header - the browser sends the HttpOnly cookie automatically
    const response = await fetch(`${importServiceUrl}/api/import/activity-planning/upload`, {
      method: 'POST',
      body: formData,
      credentials: 'include', // CRITICAL: sends HttpOnly cookie
    });

    // Handle errors
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ 
        detail: response.statusText 
      }));
      throw new Error(errorData.detail || `Upload failed: ${response.statusText}`);
    }

    // Parse success response
    const data = await response.json();
    logger.log('Activity Planning upload successful:', data);
    return data;
  } catch (error) {
    logger.error('Activity Planning upload failed:', error);
    throw error;
  }
};

/**
 * Optional: Validate file with backend before full upload
 * This endpoint may not exist initially - can be implemented later
 * @param {File} file - File to validate
 * @param {string} dataType - Type of data
 * @returns {Promise} Validation result
 */
export const validateFileWithBackend = async (file, dataType) => {
  logger.log('Validating file with backend:', file.name, dataType);
  
  const formData = new FormData();
  formData.append('file', file);
  formData.append('dataType', dataType);

  try {
    const response = await api.post('/api/upload/validate', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    logger.log('File validation successful:', response.data);
    return response.data;
  } catch (error) {
    logger.warn('File validation endpoint not available or failed:', error);
    // Return null if validation endpoint doesn't exist yet
    return null;
  }
};

/**
 * Get upload history for current trust
 * @returns {Promise} List of previous uploads
 */
export const getUploadHistory = async () => {
  try {
    const response = await api.get('/api/upload/history');
    return response.data;
  } catch (error) {
    logger.error('Failed to fetch upload history:', error);
    throw error;
  }
};

