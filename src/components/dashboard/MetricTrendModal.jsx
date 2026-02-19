import { X, TrendingUp, TrendingDown } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { formatVariance } from '../../utils/formatters';
import { getMetricColorClasses, CHART_COLORS } from '../../utils/constants';
import { getEffectiveTarget } from '../../utils/metricHelpers';
import LoadingSpinner from '../common/LoadingSpinner';

/**
 * MetricTrendModal component - displays detailed metric trend with chart
 * Extracted from MockDashboard.jsx and refactored to accept props
 * 
 * @param {Object} props
 * @param {Object} props.metric - Metric object with label, actual, target, variance, type
 * @param {Object} props.trendData - Array of trend data points {month, actual, target/benchmark/planned}
 * @param {Function} props.onClose - Close handler
 * @param {string} props.entityName - Name of entity (consultant/specialty/trust)
 * @param {boolean} props.isLoading - Loading state
 */
const MetricTrendModal = ({ 
  metric, 
  trendData, 
  onClose, 
  entityName = 'Trust Level',
  isLoading = false
}) => {
  if (!metric) return null;

  const colorClasses = getMetricColorClasses(metric.variance, metric.type);

  const getTrendAnalysis = (variance, metricType) => {
    // Determine if this is a "lower is better" metric (rates, cancellations, etc.)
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
    
    if (lowerIsBetter) {
      // For rates (lower is better): negative variance = performing better than target
      if (variance <= -20) {
        return 'Excellent performance - significantly better than target. Consider sharing best practices with other teams.';
      } else if (variance <= -10) {
        return 'Good performance - performing better than target. Continue current practices.';
      } else if (variance >= 10) {
        return 'Performance is above target threshold. Review practices and implement improvement actions.';
      } else if (variance >= 20) {
        return 'Performance is significantly above target threshold. Requires immediate attention and corrective measures.';
      } else {
        return 'Performance is near target. Continue monitoring and maintain current practices.';
      }
    } else {
      // For counts/efficiency (higher is better): positive variance = performing better than target
      if (variance >= 20) {
        return 'Excellent performance - significantly exceeding target. Consider sharing best practices with other teams.';
      } else if (variance >= 10) {
        return 'Good performance - exceeding target. Continue current practices.';
      } else if (variance <= -10) {
        return 'Performance is below target. Review practices and implement improvement actions.';
      } else if (variance <= -20) {
        return 'Performance is significantly below target. Requires immediate attention and corrective measures.';
      } else {
        return 'Performance is near target. Continue monitoring and maintain current practices.';
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white z-10">
          <div>
            <h3 className="text-xl font-bold text-gray-900">{metric.label}</h3>
            <p className="text-sm text-gray-600 mt-1">{entityName}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close modal"
          >
            <X size={24} />
          </button>
        </div>
        
        {/* Body */}
        <div className="p-6">
          {isLoading ? (
            <LoadingSpinner size="large" message="Loading trend data..." />
          ) : (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="text-sm text-gray-600 mb-1">Current Value</div>
                  <div className="text-2xl font-bold text-gray-900">
                    {metric.type === 'firstFollowRatio' && metric.actual != null
                      ? `${Math.round(metric.actual * 10)}:${10 - Math.round(metric.actual * 10)}`
                      : (metric.type === 'lateStarts' || metric.type === 'earlyFinish') && metric.actual != null
                        ? `${metric.actual.toFixed(1)} mins`
                        : (metric.actual?.toFixed(1) || '-')}
                  </div>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="text-sm text-gray-600 mb-1">Target</div>
                  <div className="text-2xl font-bold text-gray-900">
                    {metric.type === 'firstFollowRatio' && metric.target != null
                      ? `${Math.round(metric.target * 10)}:${10 - Math.round(metric.target * 10)}`
                      : (metric.type === 'lateStarts' || metric.type === 'earlyFinish') && metric.target != null
                        ? `${metric.target.toFixed(1)} mins`
                        : (metric.target?.toFixed(1) || '-')}
                  </div>
                </div>
                <div className={`${colorClasses.bg} rounded-lg p-4`}>
                  <div className={`text-sm mb-1 ${colorClasses.text}`}>Variance</div>
                  <div className={`text-2xl font-bold flex items-center gap-2 ${colorClasses.text}`}>
                    {metric.variance > 0 ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                    {formatVariance(metric.variance, 1)}
                  </div>
                </div>
              </div>

              {/* Trend Chart */}
              {trendData && trendData.length > 0 && (() => {
                // Transform trend data to consolidate target/benchmark/planned into single 'target' field
                const transformedData = trendData.map(dataPoint => ({
                  ...dataPoint,
                  target: getEffectiveTarget(dataPoint)
                }));
                
                // Check if any data points have a target value
                const hasTargetData = transformedData.some(d => d.target !== null && d.target !== undefined);
                
                return (
                  <div className="mb-4">
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">
                      {transformedData.length}-Month Trend
                    </h4>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={transformedData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line 
                          type="monotone" 
                          dataKey="actual" 
                          stroke={CHART_COLORS.ACTUAL} 
                          strokeWidth={2} 
                          name="Actual" 
                        />
                        {/* Show consolidated 'target' line if available */}
                        {hasTargetData && (
                          <Line 
                            type="monotone" 
                            dataKey="target" 
                            stroke={CHART_COLORS.TARGET} 
                            strokeWidth={2} 
                            strokeDasharray="5 5" 
                            name="Target" 
                          />
                        )}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                );
              })()}

              {/* Trend Analysis */}
              <div className={`${colorClasses.bg} border ${colorClasses.border} rounded-lg p-4`}>
                <div className={`font-semibold ${colorClasses.text} mb-2`}>Trend Analysis</div>
                <div className={`text-sm ${colorClasses.text}`}>
                  {getTrendAnalysis(metric.variance, metric.type)}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default MetricTrendModal;

