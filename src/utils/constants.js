/**
 * Dashboard constants and configuration
 */

// Tab configuration
export const TABS = {
  OUTPATIENTS: 'outpatients',
  THEATRES: 'theatres'
};

export const TAB_LABELS = {
  [TABS.OUTPATIENTS]: 'Outpatients',
  [TABS.THEATRES]: 'Theatres'
};

// Date range configuration
export const DATE_RANGES = {
  CURRENT: 'current',
  LAST_3_MONTHS: 'last3months',
  LAST_6_MONTHS: 'last6months',
  YTD: 'ytd'
};

export const DATE_RANGE_LABELS = {
  [DATE_RANGES.CURRENT]: 'Current Month',
  [DATE_RANGES.LAST_3_MONTHS]: 'Last 3 Months',
  [DATE_RANGES.LAST_6_MONTHS]: 'Last 6 Months',
  [DATE_RANGES.YTD]: 'Year to Date'
};

// View levels
export const VIEW_LEVELS = {
  TRUST: 'trust',
  SPECIALTY: 'specialty',
  CONSULTANT: 'consultant'
};

// Metric keys for Outpatients
export const OUTPATIENT_METRICS = {
  PATIENTS_SEEN: 'patientsSeen',
  CLINICS_DONE: 'clinicsDone',
  PATIENTS_PER_CLINIC: 'patientsPerClinic',
  FIRST_FOLLOW_RATIO: 'firstFollowRatio',
  DNA_RATE: 'dnaRate',
  HIC_RATE: 'hicRate',
  PIC_RATE: 'picRate'
};

// Metric keys for Theatres
export const THEATRE_METRICS = {
  PATIENTS_SEEN: 'patientsSeen',
  SESSIONS_DONE: 'sessionsDone',
  PATIENTS_PER_SESSION: 'patientsPerSession',
  TOUCHTIME_UTIL: 'touchtimeUtil',
  CANCELLATIONS: 'cancellations',
  LATE_STARTS: 'lateStarts',
  EARLY_FINISH: 'earlyFinish'
};

// Metric labels for Outpatients
export const OUTPATIENT_METRIC_LABELS = {
  [OUTPATIENT_METRICS.PATIENTS_SEEN]: 'Patients Seen',
  [OUTPATIENT_METRICS.CLINICS_DONE]: 'Clinics Done',
  [OUTPATIENT_METRICS.PATIENTS_PER_CLINIC]: 'Patients Per Clinic',
  [OUTPATIENT_METRICS.FIRST_FOLLOW_RATIO]: 'First:Follow-up Ratio',
  [OUTPATIENT_METRICS.DNA_RATE]: 'DNA Rate',
  [OUTPATIENT_METRICS.HIC_RATE]: 'HIC Rate',
  [OUTPATIENT_METRICS.PIC_RATE]: 'PIC Rate'
};

// Metric labels for Theatres
export const THEATRE_METRIC_LABELS = {
  [THEATRE_METRICS.PATIENTS_SEEN]: 'Patients Seen',
  [THEATRE_METRICS.SESSIONS_DONE]: 'Sessions Done',
  [THEATRE_METRICS.PATIENTS_PER_SESSION]: 'Patients Per Session',
  [THEATRE_METRICS.TOUCHTIME_UTIL]: 'Touchtime Utilization',
  [THEATRE_METRICS.CANCELLATIONS]: 'Cancellation Rate',
  [THEATRE_METRICS.LATE_STARTS]: 'Late Start (mins avg)',
  [THEATRE_METRICS.EARLY_FINISH]: 'Early Finish (mins avg)'
};

// Get metric label based on tab
export const getMetricLabel = (metricKey, tab) => {
  if (tab === TABS.OUTPATIENTS) {
    return OUTPATIENT_METRIC_LABELS[metricKey] || metricKey;
  } else if (tab === TABS.THEATRES) {
    return THEATRE_METRIC_LABELS[metricKey] || metricKey;
  }
  return metricKey;
};

// Get all metrics for a tab
export const getMetricsForTab = (tab) => {
  if (tab === TABS.OUTPATIENTS) {
    return Object.values(OUTPATIENT_METRICS);
  } else if (tab === TABS.THEATRES) {
    return Object.values(THEATRE_METRICS);
  }
  return [];
};

// Metrics where lower values are better
export const LOWER_IS_BETTER_METRICS = [
  OUTPATIENT_METRICS.DNA_RATE,
  OUTPATIENT_METRICS.HIC_RATE,
  OUTPATIENT_METRICS.PIC_RATE,
  THEATRE_METRICS.CANCELLATIONS,
  THEATRE_METRICS.LATE_STARTS,
  THEATRE_METRICS.EARLY_FINISH
];

// Metrics where being close to target is best (not higher or lower)
export const TARGET_IS_BEST_METRICS = [
  OUTPATIENT_METRICS.PATIENTS_SEEN,
  OUTPATIENT_METRICS.FIRST_FOLLOW_RATIO,
  OUTPATIENT_METRICS.CLINICS_DONE,
  THEATRE_METRICS.PATIENTS_SEEN,
  THEATRE_METRICS.SESSIONS_DONE
];

// Variance thresholds for color coding
export const VARIANCE_THRESHOLDS = {
  GOOD: 10,      // Within 10% is good
  WARNING: 20,   // 10-20% is warning
  CRITICAL: 20   // >20% is critical
};

// Status colors (matching Tailwind classes)
export const STATUS_COLORS = {
  GOOD: {
    text: 'text-emerald-600',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    full: 'emerald'
  },
  WARNING: {
    text: 'text-amber-600',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    full: 'amber'
  },
  CRITICAL: {
    text: 'text-red-600',
    bg: 'bg-red-50',
    border: 'border-red-200',
    full: 'red'
  },
  NEUTRAL: {
    text: 'text-gray-600',
    bg: 'bg-gray-50',
    border: 'border-gray-200',
    full: 'gray'
  },
  INFO: {
    text: 'text-blue-600',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    full: 'blue'
  }
};

// Get status based on variance and metric type
export const getMetricStatus = (variance, metricType) => {
  // For first:follow ratio, close to target is best
  if (metricType === OUTPATIENT_METRICS.FIRST_FOLLOW_RATIO) {
    if (Math.abs(variance) <= VARIANCE_THRESHOLDS.GOOD) return 'GOOD';
    if (Math.abs(variance) <= VARIANCE_THRESHOLDS.WARNING) return 'WARNING';
    return 'CRITICAL';
  }
  
  // For metrics where lower is better
  if (LOWER_IS_BETTER_METRICS.includes(metricType)) {
    if (variance <= -VARIANCE_THRESHOLDS.GOOD) return 'GOOD';
    if (variance <= VARIANCE_THRESHOLDS.GOOD) return 'WARNING';
    return 'CRITICAL';
  }
  
  // For target-based metrics (clinics/sessions done)
  if (TARGET_IS_BEST_METRICS.includes(metricType)) {
    if (Math.abs(variance) <= 5) return 'GOOD';
    if (Math.abs(variance) <= VARIANCE_THRESHOLDS.GOOD) return 'WARNING';
    return 'CRITICAL';
  }
  
  // For metrics where higher is better (default)
  if (variance >= 0) return 'GOOD';
  if (variance >= -VARIANCE_THRESHOLDS.GOOD) return 'WARNING';
  return 'CRITICAL';
};

// Get color classes for a metric
export const getMetricColorClasses = (variance, metricType) => {
  const status = getMetricStatus(variance, metricType);
  return STATUS_COLORS[status];
};

// Chart configuration
export const CHART_COLORS = {
  ACTUAL: '#3b82f6',      // blue-500
  TARGET: '#10b981',      // emerald-500
  BENCHMARK: '#f59e0b',   // amber-500
  BACKGROUND: '#f9fafb'   // gray-50
};

// Navigation routes
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  UPLOAD: '/upload',
  FORECASTING: '/forecasting',
  ACCOUNT: '/account'
};

// API configuration
export const API_CONFIG = {
  DASHBOARD_BASE: '/api/dashboard',
  CACHE_TIME: 5 * 60 * 1000,      // 5 minutes
  STALE_TIME: 2 * 60 * 1000,      // 2 minutes
  RETRY_COUNT: 3,
  RETRY_DELAY: 1000               // 1 second
};

// Pagination configuration (for future use if needed)
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100]
};

// Specialty icons/colors (for visual differentiation)
export const SPECIALTY_COLORS = {
  ophthalmology: 'blue',
  cardiology: 'red',
  orthopaedics: 'green',
  general_surgery: 'purple',
  neurology: 'indigo',
  default: 'gray'
};

// Export default configuration object
export const DASHBOARD_CONFIG = {
  tabs: TABS,
  dateRanges: DATE_RANGES,
  viewLevels: VIEW_LEVELS,
  defaultTab: TABS.OUTPATIENTS,
  defaultDateRange: DATE_RANGES.CURRENT,
  defaultViewLevel: VIEW_LEVELS.TRUST
};

// Validation rules
export const VALIDATION = {
  MIN_VARIANCE: -100,
  MAX_VARIANCE: 1000,
  MIN_VALUE: 0,
  MAX_RATIO: 1
};

// Error messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Unable to connect to the server. Please check your internet connection.',
  UNAUTHORIZED: 'Your session has expired. Please log in again.',
  FORBIDDEN: 'You do not have permission to access this data.',
  NOT_FOUND: 'The requested data could not be found.',
  SERVER_ERROR: 'An error occurred on the server. Please try again later.',
  INVALID_DATA: 'The data received is invalid. Please contact support.',
  GENERIC: 'An error occurred. Please try again.'
};

// Success messages
export const SUCCESS_MESSAGES = {
  DATA_LOADED: 'Data loaded successfully',
  DATA_REFRESHED: 'Data refreshed successfully'
};

// Loading messages
export const LOADING_MESSAGES = {
  FETCHING_DATA: 'Loading dashboard data...',
  FETCHING_TRUST: 'Loading trust overview...',
  FETCHING_SPECIALTY: 'Loading specialty data...',
  FETCHING_CONSULTANT: 'Loading consultant data...',
  FETCHING_TREND: 'Loading trend data...'
};

// Tooltips and help text
export const TOOLTIPS = {
  DNA_RATE: 'Did Not Attend (DNA) rate - percentage of patients who did not attend their scheduled appointment',
  HIC_RATE: 'Hospital Initiated Cancellation rate - percentage of clinics cancelled by the hospital',
  PIC_RATE: 'Patient Initiated Cancellation rate - percentage of clinics cancelled by patients',
  FIRST_FOLLOW_RATIO: 'Ratio of first appointments to follow-up appointments',
  TOUCHTIME_UTIL: 'Percentage of available theatre time spent on patient care',
  LATE_STARTS: 'Average number of minutes theatre sessions started late',
  EARLY_FINISH: 'Average number of minutes theatre sessions finished early'
};

