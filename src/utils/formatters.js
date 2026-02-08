/**
 * Utility functions for formatting data in the dashboard
 */

/**
 * Format a number as a percentage
 * @param {number} value - The value to format (0-100 or 0-1 depending on asDecimal)
 * @param {number} decimals - Number of decimal places (default: 1)
 * @param {boolean} asDecimal - If true, treats input as 0-1, otherwise 0-100
 * @returns {string} Formatted percentage string
 */
export const formatPercentage = (value, decimals = 1, asDecimal = false) => {
  if (value === null || value === undefined || isNaN(value)) {
    return '0.0%';
  }
  const percentage = asDecimal ? value * 100 : value;
  return `${percentage.toFixed(decimals)}%`;
};

/**
 * Format a number with commas for thousands
 * @param {number} value - The number to format
 * @param {number} decimals - Number of decimal places (default: 0)
 * @returns {string} Formatted number string
 */
export const formatNumber = (value, decimals = 0) => {
  if (value === null || value === undefined || isNaN(value)) {
    return '0';
  }
  return value.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

/**
 * Format a number as GBP currency
 * @param {number} value - The amount to format
 * @param {boolean} showPence - Whether to show pence (default: false)
 * @returns {string} Formatted currency string
 */
export const formatCurrency = (value, showPence = false) => {
  if (value === null || value === undefined || isNaN(value)) {
    return '£0';
  }
  const decimals = showPence ? 2 : 0;
  const formatted = value.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `£${formatted}`;
};

/**
 * Format a date in a consistent way
 * @param {Date|string} date - The date to format
 * @param {string} format - Format type: 'short', 'long', 'month', 'monthYear' (default: 'short')
 * @returns {string} Formatted date string
 */
export const formatDate = (date, format = 'short') => {
  if (!date) return '';
  
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(dateObj.getTime())) {
    return '';
  }
  
  const options = {
    short: { day: 'numeric', month: 'short', year: 'numeric' }, // "15 Aug 2025"
    long: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, // "Friday, 15 August 2025"
    month: { month: 'short' }, // "Aug"
    monthYear: { month: 'short', year: 'numeric' } // "Aug 2025"
  };
  
  return dateObj.toLocaleDateString('en-GB', options[format] || options.short);
};

/**
 * Format a variance value with sign and color indication
 * @param {number} variance - The variance percentage
 * @param {number} decimals - Number of decimal places (default: 1)
 * @returns {string} Formatted variance string with sign
 */
export const formatVariance = (variance, decimals = 1) => {
  if (variance === null || variance === undefined || isNaN(variance)) {
    return '0.0%';
  }
  const sign = variance > 0 ? '+' : '';
  return `${sign}${variance.toFixed(decimals)}%`;
};

/**
 * Format a ratio as X:Y
 * @param {number} ratio - The ratio as a decimal (e.g., 0.31 for 3:7)
 * @param {number} total - The total to calculate against (default: 10 for simplified display)
 * @returns {string} Formatted ratio string
 */
export const formatRatio = (ratio, total = 10) => {
  if (ratio === null || ratio === undefined || isNaN(ratio)) {
    return '0:0';
  }
  const first = Math.round(ratio * total);
  const second = total - first;
  return `${first}:${second}`;
};

/**
 * Format a metric value based on its type
 * @param {number} value - The value to format
 * @param {string} metricType - The type of metric (e.g., 'clinicsDone', 'dnaRate')
 * @returns {string} Formatted metric string
 */
export const formatMetricValue = (value, metricType) => {
  if (value === null || value === undefined || isNaN(value)) {
    return '-';
  }
  
  // Metrics that are counts/integers
  if (metricType.includes('Done') || metricType.includes('Sessions')) {
    return formatNumber(value, 0);
  }
  
  // Metrics that are percentages (already in percentage form)
  if (metricType.includes('Rate') || metricType.includes('Util')) {
    return formatPercentage(value, 1);
  }
  
  // Metrics that are ratios (0-1)
  if (metricType.includes('Ratio')) {
    return value.toFixed(2);
  }
  
  // Metrics that are time in minutes
  if (metricType.includes('Start') || metricType.includes('Finish')) {
    return `${formatNumber(value, 1)} mins`;
  }
  
  // Default: show as decimal number
  return formatNumber(value, 1);
};

/**
 * Format a date range into a human-readable string
 * @param {string} dateRange - Date range code: 'current', 'last3months', 'last6months', 'ytd'
 * @returns {string} Human-readable date range
 */
export const formatDateRange = (dateRange) => {
  const now = new Date();
  // For "current", we want to display the previous month since data is typically uploaded at month end
  const displayMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  
  const ranges = {
    current: formatDate(displayMonth, 'monthYear'), // Show previous month
    last3months: 'Last 3 Months',
    last6months: 'Last 6 Months',
    ytd: 'Year to Date'
  };
  return ranges[dateRange] || ranges.current;
};

/**
 * Shorten a label by taking first N words
 * @param {string} label - The label to shorten
 * @param {number} words - Number of words to keep (default: 2)
 * @returns {string} Shortened label
 */
export const shortenLabel = (label, words = 2) => {
  if (!label) return '';
  return label.split(' ').slice(0, words).join(' ');
};

/**
 * Format consultant name (handle Mr/Ms/Dr titles)
 * @param {string} name - Full name
 * @param {boolean} lastNameFirst - If true, returns "Smith, Dr. J" format
 * @returns {string} Formatted name
 */
export const formatConsultantName = (name, lastNameFirst = false) => {
  if (!name) return '';
  
  if (lastNameFirst) {
    // Extract title and names
    const parts = name.split(' ');
    if (parts.length >= 3) {
      const title = parts[0]; // Dr./Mr./Ms.
      const firstName = parts[1];
      const lastName = parts.slice(2).join(' ');
      return `${lastName}, ${title} ${firstName.charAt(0)}`;
    }
  }
  
  return name;
};

