import SpecialtyRow from './SpecialtyRow';
import TrustSummaryCard from './TrustSummaryCard';
import { RowSkeleton } from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';

/**
 * TrustView component - displays trust-level overview with specialty list
 * 
 * @param {Object} props
 * @param {Object} props.data - Trust data with specialties array
 * @param {Function} props.onSpecialtyClick - Handler when specialty is clicked
 * @param {string} props.activeTab - Current tab ('outpatients' or 'theatres')
 * @param {boolean} props.isLoading - Loading state
 * @param {Object} props.error - Error object if any
 */
const TrustView = ({ 
  data, 
  onSpecialtyClick, 
  activeTab, 
  isLoading = false, 
  error = null 
}) => {
  // Loading state
  if (isLoading) {
    return (
      <div>
        <div className="mb-6">
          <div className="h-8 bg-gray-200 rounded w-48 mb-2 animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-64 animate-pulse"></div>
        </div>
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
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Trust Overview</h2>
          <p className="text-gray-600">Unable to load trust data</p>
        </div>
        <ErrorMessage>
          {error.message || 'An error occurred while loading data. Please try again.'}
        </ErrorMessage>
      </div>
    );
  }

  // No data state
  if (!data || !data.specialties || data.specialties.length === 0) {
    return (
      <div>
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Trust Overview</h2>
          <p className="text-gray-600">No data available</p>
        </div>
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
          <p className="text-gray-600">
            No specialty data found for the selected period. 
            Try selecting a different date range or ensure data has been uploaded.
          </p>
        </div>
      </div>
    );
  }

  // Success state with data
  return (
    <div>
      {/* Trust Summary Card */}
      <TrustSummaryCard 
        specialties={data.specialties}
        activeTab={activeTab}
      />
      
      {/* Specialties Section Header */}
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Specialty Performance</h3>
        <p className="text-sm text-gray-600">
          {data.specialties.length} {data.specialties.length === 1 ? 'specialty' : 'specialties'} - 
          Click on any specialty to view detailed consultant-level data
        </p>
      </div>
      
      {data.specialties.map(specialty => (
        <SpecialtyRow 
          key={specialty.id}
          specialty={specialty}
          onClick={() => onSpecialtyClick(specialty)}
          activeTab={activeTab}
        />
      ))}
    </div>
  );
};

export default TrustView;

