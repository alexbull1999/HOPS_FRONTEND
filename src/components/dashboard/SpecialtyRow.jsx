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
  
  // Calculate "Patients Seen" metric from existing data
  // This will be provided directly by backend in the future
  const calculatePatientsSeen = () => {
    if (activeTab === 'outpatients') {
      const clinicsDone = metrics.clinicsDone;
      const patientsPerClinic = metrics.patientsPerClinic;
      
      const actual = Math.round((clinicsDone?.actual || 0) * (patientsPerClinic?.actual || 0));
      const target = Math.round((clinicsDone?.planned || 0) * (patientsPerClinic?.benchmark || patientsPerClinic?.target || 0));
      const variance = target > 0 ? ((actual - target) / target) * 100 : 0;
      
      return {
        actual,
        target,
        variance
      };
    } else {
      // Theatres
      const sessionsDone = metrics.sessionsDone;
      const patientsPerSession = metrics.patientsPerSession;
      
      const actual = Math.round((sessionsDone?.actual || 0) * (patientsPerSession?.actual || 0));
      const target = Math.round((sessionsDone?.planned || 0) * (patientsPerSession?.benchmark || patientsPerSession?.target || 0));
      const variance = target > 0 ? ((actual - target) / target) * 100 : 0;
      
      return {
        actual,
        target,
        variance
      };
    }
  };
  
  const patientsSeen = calculatePatientsSeen();
  const patientsSeenColorClasses = getMetricColorClasses(patientsSeen.variance, 'patientsSeen');
  
  // Get first 3 metrics after patients seen
  // Outpatients: clinicsDone, patientsPerClinic, firstFollowRatio
  // Theatres: sessionsDone, patientsPerSession, touchtimeUtil
  const metricKeys = Object.keys(metrics).slice(0, 3);
  
  /**
   * Format metric display with actual vs target
   */
  const formatMetricDisplay = (key, metric) => {
    // Clinics/Sessions Done: Show as actual/planned
    if (key.includes('Done') || key.includes('Sessions')) {
      return `${metric.actual}/${metric.planned}`;
    }
    
    // Patients Per: Show as actual vs benchmark/target
    if (key.includes('Per')) {
      const target = metric.benchmark || metric.target || metric.planned;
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
      const target = metric.target || metric.benchmark;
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
      const target = metric.benchmark || metric.target || metric.planned;
      return (
        <div className="flex flex-col items-center">
          <div className="text-2xl font-bold">{metric.actual?.toFixed(1) || '0.0'}</div>
          <div className="text-xs text-gray-500 mt-0.5">
            {target ? `Target: ${target.toFixed(1)}` : 'No target set'}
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
      
      {/* Metrics Grid - Now showing 4 metrics */}
      <div className="grid grid-cols-4 gap-6">
        {/* First metric: Patients Seen (calculated) */}
        <div className="text-center">
          <div className="text-sm text-gray-600 mb-2 font-medium">Patients Seen</div>
          <div className={`text-2xl font-bold tracking-tight ${patientsSeenColorClasses.text}`}>
            <div className="flex flex-col items-center">
              <div className="text-2xl font-bold">{patientsSeen.actual.toLocaleString()}</div>
              <div className="text-xs text-gray-500 mt-0.5">
                {patientsSeen.target > 0 ? `Target: ${patientsSeen.target.toLocaleString()}` : 'No target set'}
              </div>
            </div>
          </div>
        </div>
        
        {/* Original 3 metrics */}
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

