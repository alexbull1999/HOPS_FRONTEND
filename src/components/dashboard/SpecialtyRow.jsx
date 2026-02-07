import { ChevronRight, Activity, Eye, PersonStanding } from 'lucide-react';
import { getMetricLabel, getMetricColorClasses } from '../../utils/constants';

/**
 * Get the appropriate icon for a specialty
 * @param {string} specialtyName - Name of the specialty
 * @returns {JSX.Element} Icon component
 */
const getSpecialtyIcon = (specialtyName) => {
  const name = specialtyName.toLowerCase();
  
  if (name.includes('ophthal') || name.includes('eye')) {
    return <Eye className="text-primary-600" size={26} strokeWidth={2} />;
  }
  if (name.includes('ortho') || name.includes('orthop')) {
    return <PersonStanding className="text-primary-600" size={26} strokeWidth={2} />;
  }
  if (name.includes('cardio')) {
    return <Activity className="text-primary-600" size={26} strokeWidth={2} />;
  }
  
  // Default icon
  return <Activity className="text-primary-600" size={26} strokeWidth={2} />;
};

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
      className="bg-white border border-gray-100 rounded-2xl p-5 hover:shadow-lg hover:border-primary-200 transition-all duration-200 cursor-pointer mb-4 hover:-translate-y-0.5 shadow-xs"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center shadow-xs">
            {getSpecialtyIcon(specialty.name)}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 tracking-tight">{specialty.name}</h3>
            <div className="text-sm text-gray-500 font-medium">
              {specialty.consultants?.length || specialty.consultantCount || 0} consultants
            </div>
          </div>
        </div>
        <ChevronRight className="text-gray-400" size={24} strokeWidth={2} />
      </div>
      
      {/* Metrics Grid */}
      <div className="grid grid-cols-6 gap-4">
        {metricKeys.map(key => {
          const metric = metrics[key];
          const label = getMetricLabel(key, activeTab);
          const shortLabel = label.split(' ').slice(0, 2).join(' ');
          const colorClasses = getMetricColorClasses(metric.variance, key);
          
          return (
            <div key={key} className="text-center">
              <div className="text-xs text-gray-500 mb-1.5 font-medium">{shortLabel}</div>
              <div className={`text-lg font-bold tracking-tight ${colorClasses.text}`}>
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

