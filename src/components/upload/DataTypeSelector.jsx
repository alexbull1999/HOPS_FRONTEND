import { Calendar, ClipboardList, Users, Activity, CalendarCheck } from 'lucide-react';
import { DATA_TYPES, DATA_TYPE_INFO } from '../../services/upload';

/**
 * DataTypeSelector Component
 * Allows users to select which type of data they want to upload
 * Shows 5 options: Demand Forecast, Job Planning Format 1, Job Planning Format 2, EPR Outpatients, EPR Theatres
 */
const DataTypeSelector = ({ selectedType, onSelect }) => {
  const dataTypeOptions = [
    {
      type: DATA_TYPES.DEMAND_FORECAST,
      icon: Calendar,
      color: 'blue',
      info: DATA_TYPE_INFO[DATA_TYPES.DEMAND_FORECAST],
    },
    {
      type: DATA_TYPES.JOB_PLANNING,
      icon: ClipboardList,
      color: 'green',
      info: DATA_TYPE_INFO[DATA_TYPES.JOB_PLANNING],
    },
    {
      type: DATA_TYPES.EPR_OUTPATIENTS,
      icon: Users,
      color: 'purple',
      info: DATA_TYPE_INFO[DATA_TYPES.EPR_OUTPATIENTS],
    },
    {
      type: DATA_TYPES.EPR_THEATRES,
      icon: Activity,
      color: 'red',
      info: DATA_TYPE_INFO[DATA_TYPES.EPR_THEATRES],
    },
    {
      type: DATA_TYPES.ACTIVITY_PLANNING,
      icon: CalendarCheck,
      color: 'orange',
      info: DATA_TYPE_INFO[DATA_TYPES.ACTIVITY_PLANNING],
    },
  ];

  const colorClasses = {
    blue: {
      border: 'border-blue-300',
      bg: 'bg-blue-50',
      icon: 'text-blue-600',
      selected: 'border-blue-600 bg-blue-100',
    },
    green: {
      border: 'border-green-300',
      bg: 'bg-green-50',
      icon: 'text-green-600',
      selected: 'border-green-600 bg-green-100',
    },
    emerald: {
      border: 'border-emerald-300',
      bg: 'bg-emerald-50',
      icon: 'text-emerald-600',
      selected: 'border-emerald-600 bg-emerald-100',
    },
    purple: {
      border: 'border-purple-300',
      bg: 'bg-purple-50',
      icon: 'text-purple-600',
      selected: 'border-purple-600 bg-purple-100',
    },
    red: {
      border: 'border-red-300',
      bg: 'bg-red-50',
      icon: 'text-red-600',
      selected: 'border-red-600 bg-red-100',
    },
    orange: {
      border: 'border-orange-300',
      bg: 'bg-orange-50',
      icon: 'text-orange-600',
      selected: 'border-orange-600 bg-orange-100',
    },
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Select Data Type</h2>
        <p className="text-gray-600">
          Choose the type of data you want to upload. Each type has specific format requirements.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {dataTypeOptions.map((option) => {
          const Icon = option.icon;
          const colors = colorClasses[option.color];
          const isSelected = selectedType === option.type;

          return (
            <button
              key={option.type}
              onClick={() => onSelect(option.type)}
              className={`
                relative p-6 rounded-lg border-2 transition-all duration-200
                hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-${option.color}-500
                ${isSelected 
                  ? `${colors.selected} shadow-md` 
                  : `${colors.border} ${colors.bg} hover:border-${option.color}-400`
                }
              `}
            >
              {/* Selection indicator */}
              {isSelected && (
                <div className="absolute top-3 right-3">
                  <div className={`w-6 h-6 rounded-full bg-${option.color}-600 flex items-center justify-center`}>
                    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
              )}

              {/* Icon */}
              <div className={`mb-4 ${colors.icon}`}>
                <Icon size={32} />
              </div>

              {/* Title */}
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {option.info.label}
              </h3>

              {/* Description */}
              <p className="text-sm text-gray-600 mb-3">
                {option.info.description}
              </p>

              {/* Metadata */}
              <div className="space-y-1">
                <div className="text-xs text-gray-500 flex items-center justify-between">
                  <span>Upload Frequency:</span>
                  <span className="font-medium text-gray-700">{option.info.frequency}</span>
                </div>
                <div className="text-xs text-gray-500 flex items-center justify-between">
                  <span>{option.info.requiresTwoTabs ? 'Format:' : 'Expected Columns:'}</span>
                  <span className="font-medium text-gray-700">{option.info.columnCount}</span>
                </div>
              </div>
              
              {/* Special badge for two-tab requirement */}
              {option.info.requiresTwoTabs && (
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <div className="flex items-center text-xs text-amber-700 bg-amber-50 px-2 py-1 rounded">
                    <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                    <span>Requires 2 tabs</span>
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Help text */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3 flex-1">
            <h3 className="text-sm font-medium text-blue-900">Need help choosing?</h3>
            <div className="mt-2 text-sm text-blue-700">
              <ul className="list-disc list-inside space-y-1">
                <li>
                  <strong>Consultant Job Planning:</strong> Excel file with 2 tabs (consultant summary + scheduled activities)
                </li>
                <li>
                  <strong>Activity Planning:</strong> Monthly activity plans by specialty and POD metric
                </li>
                <li>
                  <strong>EPR Data:</strong> Upload monthly for most up-to-date patient activity analysis
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DataTypeSelector;

