import { Loader2 } from 'lucide-react';

/**
 * LoadingSpinner component - displays loading state
 * @param {Object} props
 * @param {string} props.size - Size: 'small', 'medium', 'large', 'fullscreen' (default: 'medium')
 * @param {string} props.message - Optional loading message
 * @param {string} props.className - Additional CSS classes
 */
const LoadingSpinner = ({ size = 'medium', message, className = '' }) => {
  const sizeClasses = {
    small: 'w-4 h-4',
    medium: 'w-8 h-8',
    large: 'w-12 h-12',
    fullscreen: 'w-16 h-16'
  };

  const iconSize = {
    small: 16,
    medium: 32,
    large: 48,
    fullscreen: 64
  };

  if (size === 'fullscreen') {
    return (
      <div className="fixed inset-0 bg-gray-50 bg-opacity-75 flex items-center justify-center z-50">
        <div className="text-center">
          <Loader2 
            className={`${sizeClasses[size]} text-blue-600 animate-spin mx-auto`} 
            size={iconSize[size]}
          />
          {message && (
            <p className="mt-4 text-gray-600 text-lg">{message}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div className="text-center">
        <Loader2 
          className={`${sizeClasses[size]} text-blue-600 animate-spin mx-auto`} 
          size={iconSize[size]}
        />
        {message && (
          <p className={`mt-2 text-gray-600 ${size === 'small' ? 'text-xs' : 'text-sm'}`}>
            {message}
          </p>
        )}
      </div>
    </div>
  );
};

/**
 * Inline loading spinner (for buttons, small spaces)
 */
export const InlineSpinner = ({ className = '' }) => {
  return (
    <Loader2 className={`w-4 h-4 animate-spin ${className}`} />
  );
};

/**
 * Card skeleton loader for dashboard cards
 */
export const CardSkeleton = () => {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 animate-pulse">
      <div className="h-4 bg-gray-200 rounded w-1/2 mb-3"></div>
      <div className="flex items-end justify-between">
        <div className="h-8 bg-gray-200 rounded w-1/3"></div>
        <div className="h-6 bg-gray-200 rounded w-1/4"></div>
      </div>
    </div>
  );
};

/**
 * Table row skeleton loader
 */
export const RowSkeleton = () => {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 mb-3 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
          <div>
            <div className="h-5 bg-gray-200 rounded w-32 mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-20"></div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-6 gap-3">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="text-center">
            <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
            <div className="h-5 bg-gray-200 rounded w-full"></div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LoadingSpinner;

