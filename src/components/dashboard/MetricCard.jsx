import { TrendingUp, TrendingDown } from 'lucide-react';
import { formatVariance } from '../../utils/formatters';
import { getMetricColorClasses } from '../../utils/constants';

/**
 * MetricCard component - displays a single metric with actual, target, and variance
 * Extracted from MockDashboard.jsx and refactored to accept props
 * 
 * @param {Object} props
 * @param {string} props.label - Metric label/name
 * @param {number} props.actual - Actual value
 * @param {number} props.target - Target value (consolidated from backend's target/benchmark/planned)
 * @param {number} props.variance - Variance percentage
 * @param {string} props.metricType - Metric type for color coding
 * @param {string} props.size - 'small' or 'normal' (default: 'normal')
 * @param {Function} props.onClick - Optional click handler
 */
const MetricCard = ({ 
  label, 
  actual, 
  target, 
  variance, 
  metricType, 
  size = 'normal', 
  onClick 
}) => {
  const colorClasses = getMetricColorClasses(variance, metricType);
  
  /**
   * Format the metric value for display
   */
  const formatValue = (value) => {
    if (value === null || value === undefined) return '-';
    
    // Patients Seen should be shown as whole number with comma formatting
    if (metricType === 'patientsSeen') {
      return Math.round(value).toLocaleString();
    }
    
    // First:Follow-up Ratio: show as X:Y (e.g. 3:7) not as percentage
    if (metricType === 'firstFollowRatio') {
      const first = Math.round(value * 10);
      const follow = 10 - first;
      return `${first}:${follow}`;
    }
    
    // Average Late Start / Average Early Finish: show as minutes (same backend data, format as mins)
    if (metricType === 'lateStarts' || metricType === 'earlyFinish') {
      return `${value.toFixed(1)} mins`;
    }
    
    // Check if this is a percentage/rate metric
    const isPercentage = metricType && (
      metricType.toLowerCase().includes('rate') ||
      metricType.toLowerCase().includes('util') ||
      metricType.toLowerCase().includes('cancellation')
    );
    
    return isPercentage ? `${value.toFixed(1)}%` : value.toFixed(1);
  };

  /**
   * Format the target value for display
   */
  const formatTarget = (value) => {
    if (value === null || value === undefined) return '-';
    
    // Patients Seen target should be shown as whole number with comma formatting
    if (metricType === 'patientsSeen') {
      return Math.round(value).toLocaleString();
    }
    
    // First:Follow-up Ratio: show as X:Y (e.g. 3:7) not as percentage
    if (metricType === 'firstFollowRatio') {
      const first = Math.round(value * 10);
      const follow = 10 - first;
      return `${first}:${follow}`;
    }
    
    // Average Late Start / Average Early Finish: show as minutes (same backend data, format as mins)
    if (metricType === 'lateStarts' || metricType === 'earlyFinish') {
      return `${value.toFixed(1)} mins`;
    }
    
    // Check if this is a percentage/rate metric
    const isPercentage = metricType && (
      metricType.toLowerCase().includes('rate') ||
      metricType.toLowerCase().includes('util') ||
      metricType.toLowerCase().includes('cancellation')
    );
    
    return isPercentage ? `${value.toFixed(1)}%` : value.toFixed(1);
  };
  
  /**
   * Get text color class for the metric value based on performance
   */
  const getValueColorClass = () => {
    if (variance === null || variance === undefined) return 'text-gray-900';
    
    // Determine if this is a "lower is better" metric
    const lowerIsBetter = metricType && (
      metricType.toLowerCase().includes('rate') ||
      metricType.toLowerCase().includes('dna') ||
      metricType.toLowerCase().includes('hic') ||
      metricType.toLowerCase().includes('pic') ||
      metricType.toLowerCase().includes('cancellation') ||
      metricType.toLowerCase().includes('late') ||
      metricType.toLowerCase().includes('early')
    );
    
    // For "lower is better" metrics, negative variance is GOOD
    // For "higher is better" metrics, positive variance is GOOD
    const effectiveVariance = lowerIsBetter ? -variance : variance;
    
    // Green: On track or exceeding
    if (effectiveVariance >= -5) {
      return 'text-green-600';
    }
    // Yellow: Slightly off track
    else if (effectiveVariance >= -15) {
      return 'text-yellow-600';
    }
    // Red: Significantly off track
    else {
      return 'text-red-600';
    }
  };
  
  return (
    <div 
      onClick={onClick}
      className={`bg-white border border-gray-100 rounded-2xl shadow-xs ${
        size === 'small' ? 'p-4' : 'p-5'
      } ${
        onClick ? 'cursor-pointer hover:shadow-lg hover:border-primary-200 transition-all duration-200 ease-smooth hover:-translate-y-0.5' : ''
      }`}
    >
      <div className="text-sm font-medium text-gray-600 mb-3">{label}</div>
      
      <div className="flex items-end justify-between">
        <div>
          <div className={`${size === 'small' ? 'text-2xl' : 'text-3xl'} font-bold ${getValueColorClass()} tracking-tight`}>
            {formatValue(actual)}
          </div>
          {target !== null && target !== undefined && (
            <div className="text-xs text-gray-500 mt-1.5 font-medium">
              Target: {formatTarget(target)}
            </div>
          )}
        </div>
        
        <div className={`${colorClasses.text} ${colorClasses.bg} px-3 py-1.5 rounded-xl text-sm font-semibold flex items-center gap-1.5`}>
          {variance > 0 ? <TrendingUp size={16} strokeWidth={2.5} /> : <TrendingDown size={16} strokeWidth={2.5} />}
          {formatVariance(variance, 1)}
        </div>
      </div>
      
      {onClick && (
        <div className="text-xs text-primary-600 mt-3 font-medium">Click to view trend</div>
      )}
    </div>
  );
};

export default MetricCard;

