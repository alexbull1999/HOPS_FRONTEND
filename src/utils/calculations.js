/**
 * Utility functions for calculating metrics in the dashboard
 */

/**
 * Calculate percentage utilization
 * @param {number} actual - Actual value
 * @param {number} planned - Planned value
 * @returns {number} Utilization percentage (0-100)
 */
export const calculateUtilization = (actual, planned) => {
  if (!planned || planned === 0) return 0;
  return (actual / planned) * 100;
};

/**
 * Calculate variance between actual and target/benchmark
 * @param {number} actual - Actual value
 * @param {number} target - Target or benchmark value
 * @returns {number} Variance as percentage
 */
export const calculateVariance = (actual, target) => {
  if (!target || target === 0) return 0;
  return ((actual - target) / target) * 100;
};

/**
 * Calculate DNA (Did Not Attend) rate
 * @param {number} dnas - Number of DNAs
 * @param {number} total - Total appointments
 * @returns {number} DNA rate as percentage
 */
export const calculateDNARate = (dnas, total) => {
  if (!total || total === 0) return 0;
  return (dnas / total) * 100;
};

/**
 * Calculate patients per clinic/session average
 * @param {number} totalPatients - Total number of patients seen
 * @param {number} totalSessions - Total number of sessions/clinics
 * @returns {number} Average patients per session
 */
export const calculatePatientsPerSession = (totalPatients, totalSessions) => {
  if (!totalSessions || totalSessions === 0) return 0;
  return totalPatients / totalSessions;
};

/**
 * Calculate first to follow-up ratio
 * @param {number} firstAppointments - Number of first appointments
 * @param {number} followUpAppointments - Number of follow-up appointments
 * @returns {number} Ratio as decimal (0-1)
 */
export const calculateFirstFollowRatio = (firstAppointments, followUpAppointments) => {
  const total = firstAppointments + followUpAppointments;
  if (total === 0) return 0;
  return firstAppointments / total;
};

/**
 * Calculate cancellation rate
 * @param {number} cancellations - Number of cancellations
 * @param {number} totalScheduled - Total scheduled sessions
 * @returns {number} Cancellation rate as percentage
 */
export const calculateCancellationRate = (cancellations, totalScheduled) => {
  if (!totalScheduled || totalScheduled === 0) return 0;
  return (cancellations / totalScheduled) * 100;
};

/**
 * Calculate touchtime utilization
 * @param {number} actualTouchtime - Actual touchtime in minutes
 * @param {number} availableTouchtime - Available touchtime in minutes
 * @returns {number} Utilization percentage
 */
export const calculateTouchtimeUtilization = (actualTouchtime, availableTouchtime) => {
  if (!availableTouchtime || availableTouchtime === 0) return 0;
  return (actualTouchtime / availableTouchtime) * 100;
};

/**
 * Calculate average late start time
 * @param {number} totalLateMinutes - Total minutes of late starts
 * @param {number} totalSessions - Total number of sessions
 * @returns {number} Average late start in minutes
 */
export const calculateAverageLateStart = (totalLateMinutes, totalSessions) => {
  if (!totalSessions || totalSessions === 0) return 0;
  return totalLateMinutes / totalSessions;
};

/**
 * Calculate average early finish time
 * @param {number} totalEarlyMinutes - Total minutes of early finishes
 * @param {number} totalSessions - Total number of sessions
 * @returns {number} Average early finish in minutes
 */
export const calculateAverageEarlyFinish = (totalEarlyMinutes, totalSessions) => {
  if (!totalSessions || totalSessions === 0) return 0;
  return totalEarlyMinutes / totalSessions;
};

/**
 * Aggregate metrics across multiple entities (e.g., consultants in a specialty)
 * @param {Array} entities - Array of entities with metrics
 * @param {string} metricKey - The metric to aggregate
 * @returns {Object} Aggregated metric with actual, planned/benchmark/target, and variance
 */
export const aggregateMetric = (entities, metricKey) => {
  if (!entities || entities.length === 0) {
    return { actual: 0, planned: 0, benchmark: 0, target: 0, variance: 0 };
  }

  let totalActual = 0;
  let totalTarget = 0;
  let count = 0;

  entities.forEach(entity => {
    if (entity.metrics && entity.metrics[metricKey]) {
      const metric = entity.metrics[metricKey];
      totalActual += metric.actual || 0;
      
      // Handle different target types
      if (metric.planned) {
        totalTarget += metric.planned;
      } else if (metric.benchmark) {
        totalTarget += metric.benchmark;
      } else if (metric.target) {
        totalTarget += metric.target;
      }
      
      count++;
    }
  });

  // For rate/ratio metrics, we want averages, not sums
  const isRateMetric = metricKey.includes('Rate') || 
                       metricKey.includes('Ratio') || 
                       metricKey.includes('Per') ||
                       metricKey.includes('Util') ||
                       metricKey.includes('Start') ||
                       metricKey.includes('Finish');

  if (isRateMetric && count > 0) {
    totalActual = totalActual / count;
    totalTarget = totalTarget / count;
  }

  const variance = calculateVariance(totalActual, totalTarget);

  return {
    actual: totalActual,
    planned: totalTarget,
    benchmark: totalTarget,
    target: totalTarget,
    variance
  };
};

/**
 * Generate trend data for charts (mock implementation until real data available)
 * @param {number} baseline - Current value
 * @param {number} variance - Current variance percentage
 * @param {number} periods - Number of periods to generate (default: 6)
 * @returns {Array} Array of trend data points
 */
export const generateTrendData = (baseline, variance, periods = 6) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const currentDate = new Date();
  // Use previous month since data is uploaded at end of month
  const previousMonth = (currentDate.getMonth() - 1 + 12) % 12;
  
  // Get the last N months, ending with previous month
  const trendMonths = [];
  for (let i = periods - 1; i >= 0; i--) {
    const monthIndex = (previousMonth - i + 12) % 12;
    trendMonths.push(months[monthIndex]);
  }
  
  return trendMonths.map((month, idx) => ({
    month,
    actual: baseline * (1 + (Math.random() - 0.5) * 0.1 + (variance / 100) * (idx / periods)),
    target: baseline,
    benchmark: baseline * 1.05
  }));
};

/**
 * Determine if a metric variance is within acceptable range
 * @param {number} variance - Variance percentage
 * @param {string} metricType - Type of metric
 * @returns {string} Status: 'good', 'warning', 'critical'
 */
export const getMetricStatus = (variance, metricType) => {
  const lowerIsBetter = [
    'dnaRate', 
    'hicRate', 
    'picRate', 
    'clinicsDone', 
    'cancellations', 
    'lateStarts', 
    'earlyFinish', 
    'sessionsDone'
  ];
  
  // For first:follow ratio, within 10% of target is good
  if (metricType === 'firstFollowRatio') {
    if (Math.abs(variance) <= 10) return 'good';
    if (Math.abs(variance) <= 20) return 'warning';
    return 'critical';
  }
  
  // For metrics where lower is better
  if (lowerIsBetter.includes(metricType)) {
    if (variance <= -10) return 'good';
    if (variance <= 10) return 'warning';
    return 'critical';
  }
  
  // For metrics where higher is better
  if (variance >= 0) return 'good';
  if (variance >= -10) return 'warning';
  return 'critical';
};

/**
 * Calculate weighted average (useful for trust-level aggregations)
 * @param {Array} values - Array of {value, weight} objects
 * @returns {number} Weighted average
 */
export const calculateWeightedAverage = (values) => {
  if (!values || values.length === 0) return 0;
  
  const totalWeight = values.reduce((sum, item) => sum + (item.weight || 0), 0);
  if (totalWeight === 0) return 0;
  
  const weightedSum = values.reduce((sum, item) => 
    sum + (item.value || 0) * (item.weight || 0), 0
  );
  
  return weightedSum / totalWeight;
};

/**
 * Calculate year-to-date metrics
 * @param {Array} monthlyData - Array of monthly data points
 * @returns {Object} YTD aggregated metrics
 */
export const calculateYTD = (monthlyData) => {
  if (!monthlyData || monthlyData.length === 0) {
    return { actual: 0, target: 0, variance: 0 };
  }

  const totals = monthlyData.reduce((acc, month) => {
    return {
      actual: acc.actual + (month.actual || 0),
      target: acc.target + (month.target || 0)
    };
  }, { actual: 0, target: 0 });

  return {
    actual: totals.actual,
    target: totals.target,
    variance: calculateVariance(totals.actual, totals.target)
  };
};

