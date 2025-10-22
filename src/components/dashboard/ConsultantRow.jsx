import { ChevronRight, Users } from 'lucide-react';
import { getMetricLabel, getMetricColorClasses } from '../../utils/constants';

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
  const metricKeys = Object.keys(metrics);
  
  return (
    <div 
      onClick={onClick}
      className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-all cursor-pointer mb-3"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
            <Users className="text-purple-600" size={20} />
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-900">{consultant.name}</h3>
          </div>
        </div>
        <ChevronRight className="text-gray-400" size={20} />
      </div>
      
      {/* Metrics Grid */}
      <div className="grid grid-cols-6 gap-3">
        {metricKeys.map(key => {
          const metric = metrics[key];
          const label = getMetricLabel(key, activeTab);
          const shortLabel = label.split(' ').slice(0, 2).join(' ');
          const colorClasses = getMetricColorClasses(metric.variance, key);
          
          return (
            <div key={key} className="text-center">
              <div className="text-xs text-gray-500 mb-1">{shortLabel}</div>
              <div className={`text-base font-bold ${colorClasses.text}`}>
                {key.includes('Done') || key.includes('Sessions')
                  ? `${metric.actual}/${metric.planned}` 
                  : metric.actual?.toFixed(1) || '-'
                }
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ConsultantRow;

