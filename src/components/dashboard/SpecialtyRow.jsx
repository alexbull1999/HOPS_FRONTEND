import { ChevronRight, Activity } from 'lucide-react';
import { getMetricLabel, getMetricColorClasses } from '../../utils/constants';

/**
 * SpecialtyRow component - displays specialty summary with metrics
 * Extracted from MockDashboard.jsx and refactored to accept props
 * 
 * @param {Object} props
 * @param {Object} props.specialty - Specialty object with id, name, metrics, consultants
 * @param {Function} props.onClick - Click handler for drill-down
 * @param {string} props.activeTab - Current tab ('outpatients' or 'theatres')
 */
const SpecialtyRow = ({ specialty, onClick, activeTab }) => {
  const metrics = specialty.metrics;
  const metricKeys = Object.keys(metrics);
  
  return (
    <div 
      onClick={onClick}
      className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-all cursor-pointer mb-3"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
            <Activity className="text-blue-600" size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">{specialty.name}</h3>
            <div className="text-sm text-gray-500">
              {specialty.consultants?.length || specialty.consultantCount || 0} consultants
            </div>
          </div>
        </div>
        <ChevronRight className="text-gray-400" size={24} />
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
              <div className={`text-lg font-bold ${colorClasses.text}`}>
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

export default SpecialtyRow;

