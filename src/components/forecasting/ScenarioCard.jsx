import { Calendar, Target, Edit2, Trash2, Copy } from 'lucide-react';
import PropTypes from 'prop-types';

/**
 * ScenarioCard Component
 * Displays a scenario card with name, description, and action buttons
 */
const ScenarioCard = ({ 
  scenario, 
  isActive, 
  onSelect, 
  onEdit, 
  onDelete, 
  onDuplicate,
  isBaseline = false
}) => {
  const handleClick = () => {
    if (onSelect) onSelect(scenario.id);
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    if (onEdit) onEdit(scenario.id);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (onDelete) onDelete(scenario.id);
  };

  const handleDuplicate = (e) => {
    e.stopPropagation();
    if (onDuplicate) onDuplicate(scenario.id);
  };

  // Calculate average growth rate from specialty adjustments
  const getAverageGrowth = () => {
    if (scenario.growthRates?.overall !== undefined) {
      return scenario.growthRates.overall;
    }

    // If no overall rate, calculate from specialties
    const specialties = scenario.growthRates?.specialties;
    if (!specialties || Object.keys(specialties).length === 0) {
      return 0;
    }

    // For outpatients (complex structure)
    const rates = Object.values(specialties);
    if (rates[0]?.first !== undefined) {
      // Average all the rates
      const allRates = rates.flatMap(spec => [
        spec.first?.consultant || 0,
        spec.first?.nonConsultant || 0,
        spec.followUp?.consultant || 0,
        spec.followUp?.nonConsultant || 0
      ]);
      return Math.round(allRates.reduce((sum, r) => sum + r, 0) / allRates.length);
    }

    // For theatres (simple structure)
    if (typeof rates[0] === 'number') {
      return Math.round(rates.reduce((sum, r) => sum + r, 0) / rates.length);
    }

    return 0;
  };

  const averageGrowth = getAverageGrowth();

  return (
    <div 
      className={`bg-white border-2 rounded-lg p-4 cursor-pointer transition-all ${
        isActive ? 'border-blue-500 shadow-lg' : 'border-gray-200 hover:border-blue-300'
      }`}
      onClick={handleClick}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-bold text-gray-900 mb-1">{scenario.name}</h3>
          <p className="text-sm text-gray-600 mb-2">{scenario.description}</p>
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <Calendar size={12} />
              {scenario.created ? new Date(scenario.created).toLocaleDateString() : 'N/A'}
            </span>
            <span className="flex items-center gap-1">
              <Target size={12} />
              {scenario.timeHorizon} {scenario.timeHorizon === 1 ? 'year' : 'years'}
            </span>
          </div>
        </div>
        {isActive && <div className="w-3 h-3 bg-blue-500 rounded-full flex-shrink-0"></div>}
      </div>
      
      <div className="flex items-center justify-between pt-3 border-t border-gray-200">
        <div className="text-sm font-semibold text-gray-700">
          Avg Growth: {averageGrowth}%
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleDuplicate}
            className="p-1.5 hover:bg-gray-100 rounded transition-colors"
            title="Duplicate scenario"
            aria-label="Duplicate scenario"
          >
            <Copy size={14} className="text-gray-600" />
          </button>
          <button
            onClick={handleEdit}
            className="p-1.5 hover:bg-blue-100 rounded transition-colors"
            title="Edit scenario"
            aria-label="Edit scenario"
          >
            <Edit2 size={14} className="text-blue-600" />
          </button>
          {!isBaseline && (
            <button
              onClick={handleDelete}
              className="p-1.5 hover:bg-red-100 rounded transition-colors"
              title="Delete scenario"
              aria-label="Delete scenario"
            >
              <Trash2 size={14} className="text-red-600" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

ScenarioCard.propTypes = {
  scenario: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    description: PropTypes.string,
    created: PropTypes.string,
    timeHorizon: PropTypes.number.isRequired,
    serviceType: PropTypes.oneOf(['outpatients', 'theatres']).isRequired,
    growthRates: PropTypes.object.isRequired
  }).isRequired,
  isActive: PropTypes.bool,
  onSelect: PropTypes.func,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
  onDuplicate: PropTypes.func,
  isBaseline: PropTypes.bool
};

export default ScenarioCard;

