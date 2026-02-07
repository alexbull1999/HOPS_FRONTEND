import { ChevronLeft, Activity, Eye, PersonStanding } from 'lucide-react';
import MetricCard from './MetricCard';
import ConsultantRow from './ConsultantRow';
import { CardSkeleton, RowSkeleton } from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import { getMetricLabel } from '../../utils/constants';

/**
 * Get the appropriate icon for a specialty
 * @param {string} specialtyName - Name of the specialty
 * @returns {JSX.Element} Icon component
 */
const getSpecialtyIcon = (specialtyName) => {
  const name = specialtyName.toLowerCase();
  
  if (name.includes('ophthal') || name.includes('eye')) {
    return <Eye className="text-blue-600" size={28} />;
  }
  if (name.includes('ortho') || name.includes('orthop')) {
    return <PersonStanding className="text-blue-600" size={28} />;
  }
  if (name.includes('cardio')) {
    return <Activity className="text-blue-600" size={28} />;
  }
  
  // Default icon
  return <Activity className="text-blue-600" size={28} />;
};

/**
 * SpecialtyView component - displays specialty-level metrics and consultant list
 * 
 * @param {Object} props
 * @param {Object} props.data - Specialty data with metrics and consultants
 * @param {Function} props.onBack - Handler to go back to trust view
 * @param {Function} props.onConsultantClick - Handler when consultant is clicked
 * @param {Function} props.onMetricClick - Handler when metric card is clicked
 * @param {string} props.activeTab - Current tab ('outpatients' or 'theatres')
 * @param {boolean} props.isLoading - Loading state
 * @param {Object} props.error - Error object if any
 */
const SpecialtyView = ({ 
  data, 
  onBack, 
  onConsultantClick, 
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
              <div className="h-7 bg-gray-200 rounded w-40 mb-2 animate-pulse"></div>
              <div className="h-4 bg-gray-200 rounded w-32 animate-pulse"></div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[...Array(6)].map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
        <div className="h-6 bg-gray-200 rounded w-48 mb-4 animate-pulse"></div>
        {[...Array(3)].map((_, i) => (
          <RowSkeleton key={i} />
        ))}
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
          Back to Trust Overview
        </button>
        <ErrorMessage>
          {error.message || 'An error occurred while loading specialty data. Please try again.'}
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
          Back to Trust Overview
        </button>
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
          <p className="text-gray-600">No specialty data available.</p>
        </div>
      </div>
    );
  }

  const metricKeys = data.metrics ? Object.keys(data.metrics) : [];
  const consultants = data.consultants || [];

  // Success state with data
  return (
    <div>
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 font-medium transition-colors"
      >
        <ChevronLeft size={20} />
        Back to Trust Overview
      </button>
      
      {/* Specialty Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-14 h-14 bg-blue-100 rounded-lg flex items-center justify-center">
            {getSpecialtyIcon(data.name)}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{data.name}</h2>
            <p className="text-gray-600">
              {consultants.length} {consultants.length === 1 ? 'consultant' : 'consultants'}
            </p>
          </div>
        </div>
      </div>
      
      {/* Metric Cards */}
      {metricKeys.length > 0 && (
        <div className="grid grid-cols-3 gap-4 mb-8">
          {metricKeys.map(key => {
            const metric = data.metrics[key];
            return (
              <MetricCard 
                key={key}
                label={getMetricLabel(key, activeTab)}
                actual={metric.actual}
                target={metric.planned || metric.benchmark || metric.target}
                variance={metric.variance}
                metricType={key}
                onClick={() => onMetricClick({
                  label: getMetricLabel(key, activeTab),
                  actual: metric.actual,
                  target: metric.planned || metric.benchmark || metric.target,
                  variance: metric.variance,
                  type: key
                })}
              />
            );
          })}
        </div>
      )}
      
      {/* Consultant List */}
      <div className="mb-4">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Consultant Performance</h3>
      </div>
      
      {consultants.length > 0 ? (
        consultants.map(consultant => (
          <ConsultantRow 
            key={consultant.id}
            consultant={consultant}
            onClick={() => onConsultantClick(consultant)}
            activeTab={activeTab}
          />
        ))
      ) : (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
          <p className="text-gray-600">No consultant data available for this specialty.</p>
        </div>
      )}
    </div>
  );
};

export default SpecialtyView;

