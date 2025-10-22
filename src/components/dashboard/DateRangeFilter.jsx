import { useState } from 'react';
import { Calendar } from 'lucide-react';
import { DATE_RANGES, DATE_RANGE_LABELS } from '../../utils/constants';
import { formatDateRange } from '../../utils/formatters';

/**
 * DateRangeFilter component - dropdown for selecting date range
 * Extracted from MockDashboard.jsx and refactored to accept props
 * 
 * @param {Object} props
 * @param {string} props.value - Current date range value
 * @param {Function} props.onChange - Change handler
 * @param {string} props.className - Additional CSS classes
 */
const DateRangeFilter = ({ value, onChange, className = '' }) => {
  const [showDropdown, setShowDropdown] = useState(false);

  const handleSelect = (rangeValue) => {
    onChange(rangeValue);
    setShowDropdown(false);
  };

  const dateRangeOptions = [
    { value: DATE_RANGES.CURRENT, label: formatDateRange(DATE_RANGES.CURRENT) },
    { value: DATE_RANGES.LAST_3_MONTHS, label: DATE_RANGE_LABELS[DATE_RANGES.LAST_3_MONTHS] },
    { value: DATE_RANGES.LAST_6_MONTHS, label: DATE_RANGE_LABELS[DATE_RANGES.LAST_6_MONTHS] },
    { value: DATE_RANGES.YTD, label: DATE_RANGE_LABELS[DATE_RANGES.YTD] }
  ];

  const currentLabel = dateRangeOptions.find(opt => opt.value === value)?.label || 'Select Range';

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="flex items-center gap-2 text-sm text-gray-600 bg-gray-100 px-3 py-2 rounded-lg hover:bg-gray-200 transition-colors"
      >
        <Calendar size={16} />
        {currentLabel}
      </button>
      
      {showDropdown && (
        <>
          {/* Backdrop to close dropdown when clicking outside */}
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setShowDropdown(false)}
          />
          
          {/* Dropdown menu */}
          <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-20">
            {dateRangeOptions.map(option => (
              <button
                key={option.value}
                onClick={() => handleSelect(option.value)}
                className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 transition-colors ${
                  value === option.value 
                    ? 'bg-blue-50 text-blue-600 font-semibold' 
                    : 'text-gray-700'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default DateRangeFilter;

