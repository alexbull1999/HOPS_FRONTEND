import { ChevronLeft, Users, AlertCircle, TrendingUp, TrendingDown } from 'lucide-react';
import MetricCard from './MetricCard';
import { CardSkeleton } from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import { getMetricLabel } from '../../utils/constants';
import { getEffectiveTarget } from '../../utils/metricHelpers';

/**
 * ConsultantView component - displays detailed consultant-level metrics
 * 
 * @param {Object} props
 * @param {Object} props.data - Consultant data with metrics and job plan
 * @param {string} props.specialtyName - Name of the specialty (for back button)
 * @param {Function} props.onBack - Handler to go back to specialty view
 * @param {Function} props.onMetricClick - Handler when metric card is clicked
 * @param {string} props.activeTab - Current tab ('outpatients' or 'theatres')
 * @param {boolean} props.isLoading - Loading state
 * @param {Object} props.error - Error object if any
 */
const ConsultantView = ({ 
  data, 
  specialtyName,
  onBack, 
  onMetricClick,
  activeTab, 
  isLoading = false, 
  error = null 
}) => {
  // Loading state
  if (isLoading) {
    return (
      <div>
        <div className="h-10 bg-gray-200 rounded w-48 mb-6 animate-pulse"></div>
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-14 h-14 bg-gray-200 rounded-lg animate-pulse"></div>
            <div>
              <div className="h-7 bg-gray-200 rounded w-48 mb-2 animate-pulse"></div>
              <div className="h-4 bg-gray-200 rounded w-32 animate-pulse"></div>
            </div>
          </div>
        </div>
        <div className="h-20 bg-gray-200 rounded mb-6 animate-pulse"></div>
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[...Array(6)].map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div>
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 font-medium"
        >
          <ChevronLeft size={20} />
          Back to {specialtyName || 'Specialty'}
        </button>
        <ErrorMessage>
          {error.message || 'An error occurred while loading consultant data. Please try again.'}
        </ErrorMessage>
      </div>
    );
  }

  // No data state
  if (!data) {
    return (
      <div>
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 font-medium"
        >
          <ChevronLeft size={20} />
          Back to {specialtyName || 'Specialty'}
        </button>
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
          <p className="text-gray-600">No consultant data available.</p>
        </div>
      </div>
    );
  }

  // Filter out patientsSeen from metric cards (only show in specialty/consultant rows)
  const metricKeys = data.metrics ? Object.keys(data.metrics).filter(key => key !== 'patientsSeen') : [];

  // Generate insights based on metrics
  const generateInsights = () => {
    const insights = [];
    const metrics = data.metrics;
    
    if (!metrics || metricKeys.length === 0) {
      return ['Performance data will appear here once available.'];
    }
    
    const firstMetric = metrics[metricKeys[0]];
    if (firstMetric && firstMetric.variance < -5) {
      insights.push(`${getMetricLabel(metricKeys[0], activeTab)} running ${Math.abs(firstMetric.variance).toFixed(1)}% below plan - consider job plan review`);
    } else if (firstMetric && firstMetric.variance > 5) {
      insights.push(`${getMetricLabel(metricKeys[0], activeTab)} exceeding plan by ${firstMetric.variance.toFixed(1)}% - strong performance`);
    }
    
    metricKeys.forEach(key => {
      const metric = metrics[key];
      if (['dnaRate', 'hicRate', 'picRate', 'cancellations', 'lateStarts', 'earlyFinish'].includes(key) && metric.variance > 40) {
        insights.push(`${getMetricLabel(key, activeTab)} significantly elevated - investigate and implement corrective actions`);
      }
    });
    
    const excellentMetrics = metricKeys.filter(key => {
      const metric = metrics[key];
      const lowerIsBetter = ['dnaRate', 'hicRate', 'picRate', 'cancellations', 'lateStarts', 'earlyFinish'];
      return lowerIsBetter.includes(key) && metric.variance < -15;
    });
    
    if (excellentMetrics.length > 0) {
      insights.push(`Excellent performance in ${excellentMetrics.map(k => getMetricLabel(k, activeTab).toLowerCase()).join(', ')}`);
    }
    
    if (insights.length === 0) {
      insights.push('Performance generally in line with targets');
    }
    
    return insights;
  };
  
  const insights = generateInsights();

  // Success state with data
  return (
    <div>
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 font-medium transition-colors"
      >
        <ChevronLeft size={20} />
        Back to {specialtyName || 'Specialty'}
      </button>
      
      {/* Consultant Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-14 h-14 bg-purple-100 rounded-lg flex items-center justify-center">
            <Users className="text-purple-600" size={28} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{data.name}</h2>
            <p className="text-gray-600">{data.specialtyName || specialtyName || 'Specialty'}</p>
          </div>
        </div>
      </div>
      
      {/* Key Insights */}
      {insights.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 flex items-start gap-3">
          <AlertCircle className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
          <div>
            <div className="font-semibold text-blue-900 mb-1">Key Insights</div>
            <div className="text-sm text-blue-800">
              {insights.map((insight, idx) => (
                <div key={idx}>• {insight}</div>
              ))}
            </div>
          </div>
        </div>
      )}
      
      {/* Metric Cards */}
      {metricKeys.length > 0 && (
        <div className="grid grid-cols-3 gap-4 mb-8">
          {metricKeys.map(key => {
            const metric = data.metrics[key];
            const target = getEffectiveTarget(metric);
            return (
              <MetricCard 
                key={key}
                label={getMetricLabel(key, activeTab)}
                actual={metric.actual}
                target={target}
                variance={metric.variance}
                metricType={key}
                onClick={() => onMetricClick({
                  label: getMetricLabel(key, activeTab),
                  actual: metric.actual,
                  target: target,
                  variance: metric.variance,
                  type: key
                })}
              />
            );
          })}
        </div>
      )}
      
      {/* Job Plan and Trend Analysis */}
      <div className={data.isNonConsultant ? "grid grid-cols-1" : "grid grid-cols-2 gap-6"}>
        {/* Job Plan vs Actual - Only show for actual consultants */}
        {!data.isNonConsultant && (
          <div className="bg-white border border-gray-200 rounded-lg p-5">
            <h4 className="font-bold text-gray-900 mb-4">Job Plan vs Actual</h4>
            <div className="space-y-3">
              {data.jobPlan ? (
                <>
                  <div className="flex justify-between items-center pb-2 border-b">
                    <span className="text-sm text-gray-600">
                      {activeTab === 'outpatients' ? 'Outpatient Clinics (weekly)' : 'Theatre Sessions (weekly)'}
                    </span>
                    <span className="font-semibold">
                      {activeTab === 'outpatients' 
                        ? `${data.jobPlan.outpatientClinicsPerWeek?.planned || '-'} planned / ${data.jobPlan.outpatientClinicsPerWeek?.actual || '-'} actual`
                        : `${data.jobPlan.theatreSessionsPerWeek?.planned || '-'} planned / ${data.jobPlan.theatreSessionsPerWeek?.actual || '-'} actual`
                      }
                    </span>
                  </div>
                  <div className="flex justify-between items-center pb-2 border-b">
                    <span className="text-sm text-gray-600">Working weeks per year</span>
                    <span className="font-semibold">{data.jobPlan.workingWeeksPerYear || '-'} weeks</span>
                  </div>
                  <div className="flex justify-between items-center pb-2 border-b">
                    <span className="text-sm text-gray-600">Direct Clinical Care PAs</span>
                    <span className="font-semibold">{data.jobPlan.directClinicalCarePAs || '-'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">SPA allocation</span>
                    <span className="font-semibold">{data.jobPlan.spaAllocation || '-'}</span>
                  </div>
                </>
              ) : (
                <p className="text-sm text-gray-500">Job plan data not available</p>
              )}
            </div>
          </div>
        )}
        
        {/* Trend Analysis */}
        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <h4 className="font-bold text-gray-900 mb-4">Trend Analysis (Last 6 Months)</h4>
          <div className="space-y-3">
            {metricKeys.length > 0 && data.metrics ? (
              <>
                <div className="flex justify-between items-center pb-2 border-b">
                  <span className="text-sm text-gray-600">
                    {activeTab === 'outpatients' ? 'Clinics' : 'Sessions'} trend
                  </span>
                  <span className={`font-semibold flex items-center gap-1 ${
                    data.metrics[metricKeys[0]]?.variance < 0 ? 'text-amber-600' : 'text-emerald-600'
                  }`}>
                    {data.metrics[metricKeys[0]]?.variance < 0 ? (
                      <><TrendingDown size={16} /> Declining</>
                    ) : (
                      <><TrendingUp size={16} /> Improving</>
                    )}
                  </span>
                </div>
                {metricKeys[3] && data.metrics[metricKeys[3]] && (
                  <div className="flex justify-between items-center pb-2 border-b">
                    <span className="text-sm text-gray-600">
                      {activeTab === 'outpatients' ? 'DNA rate' : 'Cancellation rate'} trend
                    </span>
                    <span className={`font-semibold flex items-center gap-1 ${
                      data.metrics[metricKeys[3]].variance > 20 ? 'text-red-600' : 'text-emerald-600'
                    }`}>
                      {data.metrics[metricKeys[3]].variance > 20 ? (
                        <><TrendingUp size={16} /> Increasing</>
                      ) : (
                        <><TrendingDown size={16} /> Stable</>
                      )}
                    </span>
                  </div>
                )}
                <div className="flex justify-between items-center pb-2 border-b">
                  <span className="text-sm text-gray-600">
                    {activeTab === 'outpatients' ? 'Patients per clinic' : 'Patients per session'}
                  </span>
                  <span className="text-emerald-600 font-semibold flex items-center gap-1">
                    <TrendingUp size={16} /> Stable
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Overall performance</span>
                  <span className={`font-semibold ${
                    insights.some(i => i.includes('significantly elevated')) ? 'text-red-600' : 
                    insights.some(i => i.includes('strong performance')) ? 'text-emerald-600' : 
                    'text-amber-600'
                  }`}>
                    {insights.some(i => i.includes('significantly elevated')) ? 'Needs attention' :
                     insights.some(i => i.includes('strong performance')) ? 'Strong' :
                     'On track'}
                  </span>
                </div>
              </>
            ) : (
              <p className="text-sm text-gray-500">Trend data not available</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConsultantView;

