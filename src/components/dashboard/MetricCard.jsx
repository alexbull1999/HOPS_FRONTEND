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
 * @param {number} props.target - Target/benchmark/planned value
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
   * Get text color class for the metric value based on performance
   */
  const getValueColorClass = () => {
    if (variance === null || variance === undefined) return 'text-gray-900';
    
    // Green: On track or exceeding (within ±5% or better)
    if (variance >= -5) {
      return 'text-green-600';
    }
    // Yellow: Slightly off track (-5% to -15%)
    else if (variance >= -15) {
      return 'text-yellow-600';
    }
    // Red: Significantly off track (< -15%)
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
            {actual !== null && actual !== undefined ? actual.toFixed(1) : '-'}
          </div>
          {target !== null && target !== undefined && (
            <div className="text-xs text-gray-500 mt-1.5 font-medium">
              Target: {target.toFixed(1)}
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

