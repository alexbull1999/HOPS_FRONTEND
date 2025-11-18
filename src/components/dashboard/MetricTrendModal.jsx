import { X, TrendingUp, TrendingDown } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { formatVariance } from '../../utils/formatters';
import { getMetricColorClasses, CHART_COLORS } from '../../utils/constants';
import LoadingSpinner from '../common/LoadingSpinner';

/**
 * MetricTrendModal component - displays detailed metric trend with chart
 * Extracted from MockDashboard.jsx and refactored to accept props
 * 
 * @param {Object} props
 * @param {Object} props.metric - Metric object with label, actual, target, variance, type
 * @param {Object} props.trendData - Array of trend data points {month, actual, target, benchmark}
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

  const getTrendAnalysis = (variance) => {
    if (variance > 20) {
      return 'This metric is significantly above target and requires immediate attention. Consider implementing corrective measures.';
    } else if (variance > 10) {
      return 'This metric is moderately above target. Monitor closely and plan interventions if trend continues.';
    } else if (variance < -10) {
      return 'This metric is performing well below target/benchmark. Excellent performance - consider sharing best practices.';
    } else {
      return 'This metric is within acceptable range. Continue current practices and monitor for any changes.';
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
                    {metric.actual?.toFixed(1) || '-'}
                  </div>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="text-sm text-gray-600 mb-1">Target/Benchmark</div>
                  <div className="text-2xl font-bold text-gray-900">
                    {metric.target?.toFixed(1) || '-'}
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
              {trendData && trendData.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">
                    {trendData.length}-Month Trend
                  </h4>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={trendData}>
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
                      {/* Show 'planned' if available (for Clinics Done, Sessions Done) */}
                      {trendData?.[0]?.planned !== undefined && (
                        <Line 
                          type="monotone" 
                          dataKey="planned" 
                          stroke={CHART_COLORS.TARGET} 
                          strokeWidth={2} 
                          strokeDasharray="5 5" 
                          name="Planned" 
                        />
                      )}
                      {/* Show 'target' if available (for other metrics) */}
                      {trendData?.[0]?.target !== undefined && (
                        <Line 
                          type="monotone" 
                          dataKey="target" 
                          stroke={CHART_COLORS.TARGET} 
                          strokeWidth={2} 
                          strokeDasharray="5 5" 
                          name="Target" 
                        />
                      )}
                      {/* Show 'benchmark' if available */}
                      {trendData?.[0]?.benchmark !== undefined && (
                        <Line 
                          type="monotone" 
                          dataKey="benchmark" 
                          stroke={CHART_COLORS.BENCHMARK} 
                          strokeWidth={2} 
                          strokeDasharray="5 5" 
                          name="Benchmark" 
                        />
                      )}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Trend Analysis */}
              <div className={`${colorClasses.bg} border ${colorClasses.border} rounded-lg p-4`}>
                <div className={`font-semibold ${colorClasses.text} mb-2`}>Trend Analysis</div>
                <div className={`text-sm ${colorClasses.text}`}>
                  {getTrendAnalysis(metric.variance)}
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

