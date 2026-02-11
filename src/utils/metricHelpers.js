/**
 * Utility functions for handling metric data
 */

/**
 * Get the effective target value from a metric object
 * The backend returns actual, target, benchmark, and planned
 * Only one of target/benchmark/planned will have a value for each metric
 * This function consolidates them into a single "target" value for frontend display
 * 
 * @param {Object} metric - Metric object with actual, target, benchmark, planned, variance
 * @returns {number|null} The effective target value or null if none exist
 */
export function getEffectiveTarget(metric) {
  if (!metric) return null;
  
  // Return whichever of target, benchmark, or planned has a value
  // Only one should have a value at a time
  return metric.target ?? metric.benchmark ?? metric.planned ?? null;
}

/**
 * Check if a metric has a target value set
 * @param {Object} metric - Metric object
 * @returns {boolean} True if any target value exists
 */
export function hasTarget(metric) {
  return getEffectiveTarget(metric) !== null;
}
