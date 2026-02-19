import { ChevronRight, Activity, Eye, PersonStanding } from 'lucide-react';
import { getMetricLabel, getMetricColorClasses } from '../../utils/constants';
import { getEffectiveTarget } from '../../utils/metricHelpers';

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
  
  // Get first 4 metrics from backend
  // Outpatients: patientsSeen, clinicsDone, patientsPerClinic, firstFollowRatio
  // Theatres: patientsSeen, sessionsDone, patientsPerSession, touchtimeUtil
  const metricKeys = Object.keys(metrics).slice(0, 4);
  
  /**
   * Format metric display with actual vs target
   */
  const formatMetricDisplay = (key, metric) => {
    const target = getEffectiveTarget(metric);
    
    // Patients Seen: Show as actual with target
    if (key === 'patientsSeen') {
      return (
        <div className="flex flex-col items-center">
          <div className="text-2xl font-bold">{metric.actual?.toLocaleString() || '0'}</div>
          <div className="text-xs text-gray-500 mt-0.5">
            {target ? `Target: ${Math.round(target).toLocaleString()}` : 'No target set'}
          </div>
        </div>
      );
    }
    
    // Clinics/Sessions Done: Show as actual/target
    if (key.includes('Done') || key.includes('Sessions')) {
      return `${metric.actual}/${target || '-'}`;
    }
    
    // Patients Per: Show as actual vs target
    if (key.includes('Per')) {
      return (
        <div className="flex flex-col items-center">
          <div className="text-2xl font-bold">{metric.actual?.toFixed(1) || '0.0'}</div>
          <div className="text-xs text-gray-500 mt-0.5">
            {target ? `Target: ${target.toFixed(1)}` : 'No target set'}
          </div>
        </div>
      );
    }
    
    // First:Follow-up Ratio: Show as ratio with target
    if (key.includes('Ratio')) {
      const actual = metric.actual || 0;
      // Convert decimal to simplified ratio (e.g., 0.3 = 3:7)
      const firstPct = Math.round(actual * 10);
      const followPct = 10 - firstPct;
      
      return (
        <div className="flex flex-col items-center">
          <div className="text-2xl font-bold">{firstPct}:{followPct}</div>
          <div className="text-xs text-gray-500 mt-0.5">
            {target ? `Target: ${Math.round(target * 10)}:${10 - Math.round(target * 10)}` : 'No target set'}
          </div>
        </div>
      );
    }
    
    // Utilization / Percentage metrics: Show with target
    if (key.includes('Util') || key.includes('touchtime')) {
      return (
        <div className="flex flex-col items-center">
          <div className="text-2xl font-bold">{metric.actual?.toFixed(1) || '0.0'}</div>
          <div className="text-xs text-gray-500 mt-0.5">
            {target ? `Target: ${target.toFixed(1)}` : 'No target set'}
          </div>
        </div>
      );
    }
    
    // Average Late Start / Average Early Finish (mins): same backend data, format as mins
    if (key === 'lateStarts' || key === 'earlyFinish') {
      return (
        <div className="flex flex-col items-center">
          <div className="text-2xl font-bold">{metric.actual != null ? `${metric.actual.toFixed(1)} mins` : '-'}</div>
          <div className="text-xs text-gray-500 mt-0.5">
            {target != null ? `Target: ${target.toFixed(1)} mins` : 'No target set'}
          </div>
        </div>
      );
    }
    
    // Rate metrics (DNA, HIC, PIC, Cancellations): Show as percentage with target
    if (key.includes('Rate') || key.includes('rate') || key.includes('cancellation')) {
      return (
        <div className="flex flex-col items-center">
          <div className="text-2xl font-bold">{metric.actual?.toFixed(1) || '0.0'}%</div>
          <div className="text-xs text-gray-500 mt-0.5">
            {target ? `Target: ${target.toFixed(1)}%` : 'No target set'}
          </div>
        </div>
      );
    }
    
    // Default: just show actual
    return metric.actual?.toFixed(1) || '0.0';
  };
  
  return (
    <div 
      onClick={onClick}
      className="bg-white border border-gray-100 rounded-2xl p-6 hover:shadow-lg hover:border-primary-200 transition-all duration-200 cursor-pointer mb-4 hover:-translate-y-0.5 shadow-xs"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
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
      
      {/* Metrics Grid - Showing 4 metrics from backend */}
      <div className="grid grid-cols-4 gap-6">
        {metricKeys.map(key => {
          const metric = metrics[key];
          const label = getMetricLabel(key, activeTab);
          const colorClasses = getMetricColorClasses(metric.variance, key);
          
          return (
            <div key={key} className="text-center">
              <div className="text-sm text-gray-600 mb-2 font-medium">{label}</div>
              <div className={`text-2xl font-bold tracking-tight ${colorClasses.text}`}>
                {formatMetricDisplay(key, metric)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SpecialtyRow;

