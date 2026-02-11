import { Users, TrendingDown, TrendingUp, AlertCircle } from 'lucide-react';

/**
 * Calculate percentage of specialties that are off target for a given metric
 * @param {Array} specialties - Array of specialty data
 * @param {string} metricKey - The metric key to check (e.g., 'clinicsDone', 'patientsPerClinic')
 * @returns {number} Percentage of specialties off target
 */
const calculateOffTargetPercentage = (specialties, metricKey) => {
  if (!specialties || specialties.length === 0) return 0;
  
  console.log(`Calculating off-target % for ${metricKey}`);
  console.log('Specialties:', specialties);
  
  const specialtiesWithTarget = specialties.filter(s => {
    const metric = s.metrics?.[metricKey];
    // Check for both 'target' and 'benchmark' as the API uses different names
    const targetValue = metric?.target ?? metric?.benchmark ?? metric?.planned;
    const hasTarget = targetValue !== null && targetValue !== undefined;
    console.log(`${s.name} - ${metricKey}:`, {
      actual: metric?.actual,
      target: metric?.target,
      benchmark: metric?.benchmark,
      planned: metric?.planned,
      targetValue,
      hasTarget
    });
    return hasTarget;
  });
  
  console.log(`Specialties with target for ${metricKey}:`, specialtiesWithTarget.length);
  
  if (specialtiesWithTarget.length === 0) return 0;
  
  const offTarget = specialtiesWithTarget.filter(s => {
    const metric = s.metrics[metricKey];
    const actual = metric.actual || 0;
    // Check for both 'target' and 'benchmark' and 'planned'
    const target = metric.target ?? metric.benchmark ?? metric.planned;
    
    if (!target) return false;
    
    // Calculate variance percentage
    const variance = ((actual - target) / target) * 100;
    const isOffTarget = variance < -5;
    
    console.log(`${s.name} - ${metricKey}:`, {
      actual,
      target,
      variance: variance.toFixed(2),
      isOffTarget
    });
    
    // Off target if more than 5% below target
    return isOffTarget;
  });
  
  const percentage = Math.round((offTarget.length / specialtiesWithTarget.length) * 100);
  console.log(`${metricKey}: ${offTarget.length}/${specialtiesWithTarget.length} = ${percentage}%`);
  
  return percentage;
};

/**
 * Calculate total patients seen across all specialties
 * @param {Array} specialties - Array of specialty data
 * @param {string} activeTab - 'outpatients' or 'theatres'
 * @returns {number} Total patients seen
 */
const calculateTotalPatients = (specialties, activeTab) => {
  if (!specialties || specialties.length === 0) return 0;
  
  return specialties.reduce((total, specialty) => {
    const metrics = specialty.metrics;
    if (!metrics) return total;
    
    // Use backend patientsSeen if available, otherwise calculate from components
    if (metrics.patientsSeen?.actual !== undefined) {
      return total + (metrics.patientsSeen.actual || 0);
    }
    
    // Fallback to calculation if patientsSeen not provided by backend
    if (activeTab === 'outpatients') {
      const clinicsDone = metrics.clinicsDone?.actual || 0;
      const patientsPerClinic = metrics.patientsPerClinic?.actual || 0;
      return total + (clinicsDone * patientsPerClinic);
    } else {
      const sessionsDone = metrics.sessionsDone?.actual || 0;
      const patientsPerSession = metrics.patientsPerSession?.actual || 0;
      return total + (sessionsDone * patientsPerSession);
    }
  }, 0);
};

/**
 * TrustSummaryCard - Displays aggregated trust-level metrics
 * 
 * @param {Object} props
 * @param {Array} props.specialties - Array of specialty data
 * @param {string} props.activeTab - 'outpatients' or 'theatres'
 */
const TrustSummaryCard = ({ specialties, activeTab }) => {
  const isOutpatients = activeTab === 'outpatients';
  
  // Calculate metrics
  const totalPatients = calculateTotalPatients(specialties, activeTab);
  
  const metric1Key = isOutpatients ? 'clinicsDone' : 'sessionsDone';
  const metric2Key = isOutpatients ? 'patientsPerClinic' : 'patientsPerSession';
  const metric3Key = isOutpatients ? 'firstFollowRatio' : 'touchtimeUtil';
  
  const metric1OffTarget = calculateOffTargetPercentage(specialties, metric1Key);
  const metric2OffTarget = calculateOffTargetPercentage(specialties, metric2Key);
  const metric3OffTarget = calculateOffTargetPercentage(specialties, metric3Key);
  
  const metric1Label = isOutpatients ? 'Clinics Done' : 'Sessions Done';
  const metric2Label = isOutpatients ? 'Patients Per Clinic' : 'Patients Per Session';
  const metric3Label = isOutpatients ? 'First:Follow-up Ratio' : 'Touchtime Utilization';
  
  /**
   * Get color classes based on percentage off target
   */
  const getStatusColor = (percentage) => {
    if (percentage === 0) return 'text-green-600 bg-green-50';
    if (percentage <= 25) return 'text-yellow-600 bg-yellow-50';
    if (percentage <= 50) return 'text-orange-600 bg-orange-50';
    return 'text-red-600 bg-red-50';
  };
  
  const getStatusIcon = (percentage) => {
    if (percentage === 0) return <TrendingUp size={20} />;
    if (percentage <= 25) return <AlertCircle size={20} />;
    return <TrendingDown size={20} />;
  };
  
  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border-2 border-blue-200 p-6 mb-6 shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
          <Users className="text-white" size={22} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Trust Overview</h2>
          <p className="text-sm text-gray-600">
            Performance across {specialties?.length || 0} {specialties?.length === 1 ? 'specialty' : 'specialties'}
          </p>
        </div>
      </div>
      
      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Total Patients */}
        <div className="bg-white rounded-lg p-4 border border-blue-100 shadow-sm">
          <div className="text-sm font-medium text-gray-600 mb-2">
            Total Patients Seen
          </div>
          <div className="text-3xl font-bold text-blue-600">
            {totalPatients.toLocaleString()}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            Across all specialties
          </div>
        </div>
        
        {/* Metric 1: Clinics/Sessions Done */}
        <div className={`rounded-lg p-4 border shadow-sm ${getStatusColor(metric1OffTarget)}`}>
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm font-medium">{metric1Label}</div>
            {getStatusIcon(metric1OffTarget)}
          </div>
          <div className="text-3xl font-bold">
            {metric1OffTarget}%
          </div>
          <div className="text-xs mt-1">
            of specialties off target
          </div>
        </div>
        
        {/* Metric 2: Patients Per Clinic/Session */}
        <div className={`rounded-lg p-4 border shadow-sm ${getStatusColor(metric2OffTarget)}`}>
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm font-medium">{metric2Label}</div>
            {getStatusIcon(metric2OffTarget)}
          </div>
          <div className="text-3xl font-bold">
            {metric2OffTarget}%
          </div>
          <div className="text-xs mt-1">
            of specialties off target
          </div>
        </div>
        
        {/* Metric 3: Ratio/Utilization */}
        <div className={`rounded-lg p-4 border shadow-sm ${getStatusColor(metric3OffTarget)}`}>
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm font-medium">{metric3Label}</div>
            {getStatusIcon(metric3OffTarget)}
          </div>
          <div className="text-3xl font-bold">
            {metric3OffTarget}%
          </div>
          <div className="text-xs mt-1">
            of specialties off target
          </div>
        </div>
      </div>
      
      {/* Footer Note */}
      <div className="mt-4 pt-4 border-t border-blue-200">
        <p className="text-xs text-gray-600 flex items-center gap-2">
          <AlertCircle size={14} />
          Off target metrics are calculated based on specialties with defined targets. Scroll down for specialty-level details.
        </p>
      </div>
    </div>
  );
};

export default TrustSummaryCard;
