import { ChevronRight, Users } from 'lucide-react';
import { getMetricLabel, getMetricColorClasses } from '../../utils/constants';
import { getEffectiveTarget } from '../../utils/metricHelpers';

/**
 * ConsultantRow component - displays consultant summary with metrics
 * Extracted from MockDashboard.jsx and refactored to accept props
 * 
 * @param {Object} props
 * @param {Object} props.consultant - Consultant object with id, name, metrics
 * @param {Function} props.onClick - Click handler for drill-down
 * @param {string} props.activeTab - Current tab ('outpatients' or 'theatres')
 */
const ConsultantRow = ({ consultant, onClick, activeTab }) => {
  const metrics = consultant.metrics;
  // Filter out patientsSeen from consultant row display
  const metricKeys = Object.keys(metrics).filter(key => key !== 'patientsSeen');
  
  return (
    <div 
      onClick={onClick}
      className="bg-white border border-gray-100 rounded-2xl p-5 hover:shadow-lg hover:border-primary-200 transition-all duration-200 cursor-pointer mb-4 hover:-translate-y-0.5 shadow-xs"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center shadow-xs">
            <Users className="text-purple-600" size={22} strokeWidth={2} />
          </div>
          <div>
            <h3 className="text-base font-semibold text-gray-900 tracking-tight">{consultant.name}</h3>
          </div>
        </div>
        <ChevronRight className="text-gray-400" size={22} strokeWidth={2} />
      </div>
      
      {/* Metrics Grid */}
      <div className="grid grid-cols-6 gap-4">
        {metricKeys.map(key => {
          const metric = metrics[key];
          const label = getMetricLabel(key, activeTab);
          const shortLabel = label.split(' ').slice(0, 2).join(' ');
          const colorClasses = getMetricColorClasses(metric.variance, key);
          
          // Format value based on metric type
          let displayValue;
          if (key === 'patientsSeen') {
            displayValue = metric.actual?.toLocaleString() || '-';
          } else if (key.includes('Done') || key.includes('Sessions')) {
            const target = getEffectiveTarget(metric);
            displayValue = `${metric.actual}/${target || '-'}`;
          } else if (key.includes('Ratio')) {
            // First:Follow-up Ratio: show as X:Y (e.g. 3:7) like TrustView and SpecialtyRow
            const actual = metric.actual ?? 0;
            const firstPct = Math.round(actual * 10);
            const followPct = 10 - firstPct;
            displayValue = `${firstPct}:${followPct}`;
          } else if (key === 'lateStarts' || key === 'earlyFinish') {
            // Average Late Start / Average Early Finish: same backend data, format as mins
            displayValue = metric.actual != null ? `${metric.actual.toFixed(1)} mins` : '-';
          } else if (key.includes('Rate') || key.includes('rate') || key.includes('cancellation') || key.includes('Util')) {
            // Display rates, percentages, and utilization with % sign
            displayValue = `${metric.actual?.toFixed(1) || '0.0'}%`;
          } else {
            // Default for other metrics
            displayValue = metric.actual?.toFixed(1) || '-';
          }
          
          return (
            <div key={key} className="text-center">
              <div className="text-xs text-gray-500 mb-1.5 font-medium">{shortLabel}</div>
              <div className={`text-base font-bold tracking-tight ${colorClasses.text}`}>
                {displayValue}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ConsultantRow;

