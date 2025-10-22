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
  
  return (
    <div 
      onClick={onClick}
      className={`bg-white border border-gray-200 rounded-lg ${
        size === 'small' ? 'p-3' : 'p-4'
      } ${
        onClick ? 'cursor-pointer hover:shadow-lg hover:border-blue-300 transition-all' : ''
      }`}
    >
      <div className="text-sm text-gray-600 mb-2">{label}</div>
      
      <div className="flex items-end justify-between">
        <div>
          <div className={`${size === 'small' ? 'text-2xl' : 'text-3xl'} font-bold text-gray-900`}>
            {actual !== null && actual !== undefined ? actual.toFixed(1) : '-'}
          </div>
          {target !== null && target !== undefined && (
            <div className="text-xs text-gray-500 mt-1">
              Target: {target.toFixed(1)}
            </div>
          )}
        </div>
        
        <div className={`${colorClasses.text} ${colorClasses.bg} px-2 py-1 rounded text-sm font-semibold flex items-center gap-1`}>
          {variance > 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          {formatVariance(variance, 1)}
        </div>
      </div>
      
      {onClick && (
        <div className="text-xs text-blue-600 mt-2">Click to view trend</div>
      )}
    </div>
  );
};

export default MetricCard;

