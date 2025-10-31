import { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import PropTypes from 'prop-types';

/**
 * ScenarioEditor Component
 * Modal for creating or editing forecasting scenarios
 */
const ScenarioEditor = ({ 
  scenario, 
  baselineData,
  serviceType,
  onSave, 
  onCancel,
  isNew = false
}) => {
  const [editedScenario, setEditedScenario] = useState({
    name: '',
    description: '',
    timeHorizon: 5,
    serviceType: serviceType || 'outpatients',
    growthRates: {
      overall: 5,
      specialties: {}
    }
  });

  const [errors, setErrors] = useState({});

  // Initialize form with scenario data if editing
  useEffect(() => {
    if (scenario) {
      setEditedScenario({ ...scenario });
    } else if (baselineData) {
      // Initialize with baseline specialties
      initializeGrowthRates();
    }
  }, [scenario, baselineData]);

  const initializeGrowthRates = () => {
    if (!baselineData) return;

    const specialties = baselineData[editedScenario.serviceType]?.specialties || [];
    const growthRates = {
      overall: 5,
      specialties: {}
    };

    specialties.forEach(specialty => {
      if (editedScenario.serviceType === 'outpatients') {
        growthRates.specialties[specialty.id] = {
          first: { consultant: 5, nonConsultant: 5 },
          followUp: { consultant: 5, nonConsultant: 5 }
        };
      } else {
        growthRates.specialties[specialty.id] = 5;
      }
    });

    setEditedScenario(prev => ({ ...prev, growthRates }));
  };

  const validate = () => {
    const newErrors = {};

    if (!editedScenario.name || editedScenario.name.trim().length === 0) {
      newErrors.name = 'Scenario name is required';
    }

    if (!editedScenario.description || editedScenario.description.trim().length === 0) {
      newErrors.description = 'Description is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validate()) {
      onSave(editedScenario);
    }
  };

  const handleOverallGrowthChange = (value) => {
    const numValue = parseFloat(value) || 0;
    
    setEditedScenario(prev => {
      const newGrowthRates = { ...prev.growthRates, overall: numValue };
      
      // Update all specialty rates to match overall
      const specialties = baselineData[prev.serviceType]?.specialties || [];
      specialties.forEach(specialty => {
        if (prev.serviceType === 'outpatients') {
          newGrowthRates.specialties[specialty.id] = {
            first: { consultant: numValue, nonConsultant: numValue },
            followUp: { consultant: numValue, nonConsultant: numValue }
          };
        } else {
          newGrowthRates.specialties[specialty.id] = numValue;
        }
      });

      return { ...prev, growthRates: newGrowthRates };
    });
  };

  const handleSpecialtyGrowthChange = (specialtyId, value, demandType = null, staffType = null) => {
    const numValue = parseFloat(value) || 0;

    setEditedScenario(prev => {
      const newGrowthRates = { ...prev.growthRates };
      
      if (prev.serviceType === 'outpatients' && demandType && staffType) {
        // Outpatients: Update specific demand/staff type
        if (!newGrowthRates.specialties[specialtyId]) {
          newGrowthRates.specialties[specialtyId] = {
            first: { consultant: 5, nonConsultant: 5 },
            followUp: { consultant: 5, nonConsultant: 5 }
          };
        }
        newGrowthRates.specialties[specialtyId][demandType][staffType] = numValue;
      } else {
        // Theatres: Simple value
        newGrowthRates.specialties[specialtyId] = numValue;
      }

      return { ...prev, growthRates: newGrowthRates };
    });
  };

  const specialties = baselineData?.[editedScenario.serviceType]?.specialties || [];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-auto">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white z-10">
          <div>
            <h3 className="text-xl font-bold text-gray-900">
              {isNew ? 'Create New Scenario' : 'Edit Scenario'}
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              {editedScenario.serviceType === 'outpatients' ? 'Outpatients' : 'Theatres'} Forecasting
            </p>
          </div>
          <button 
            onClick={onCancel} 
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6">
          {/* Basic Information */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Scenario Name *
            </label>
            <input
              type="text"
              value={editedScenario.name}
              onChange={(e) => setEditedScenario({ ...editedScenario, name: e.target.value })}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.name ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="e.g., Aggressive Growth Scenario"
            />
            {errors.name && <p className="text-red-600 text-sm mt-1">{errors.name}</p>}
          </div>

          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              value={editedScenario.description}
              onChange={(e) => setEditedScenario({ ...editedScenario, description: e.target.value })}
              rows={2}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.description ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Brief description of this scenario's assumptions"
            />
            {errors.description && <p className="text-red-600 text-sm mt-1">{errors.description}</p>}
          </div>

          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Time Horizon
            </label>
            <select
              value={editedScenario.timeHorizon}
              onChange={(e) => setEditedScenario({ ...editedScenario, timeHorizon: parseInt(e.target.value) })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value={1}>1 Year</option>
              <option value={2}>2 Years</option>
              <option value={3}>3 Years</option>
              <option value={5}>5 Years</option>
            </select>
          </div>

          {/* Overall Growth Rate */}
          <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Overall Growth Rate (Annual %)
            </label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="-5"
                max="20"
                step="0.5"
                value={editedScenario.growthRates.overall}
                onChange={(e) => handleOverallGrowthChange(e.target.value)}
                className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <span className="text-2xl font-bold text-gray-900 w-16 text-right">
                {editedScenario.growthRates.overall}%
              </span>
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>-5%</span>
              <span className="text-gray-700 font-medium">Applies to all specialties below</span>
              <span>20%</span>
            </div>
          </div>

          {/* Specialty-Specific Growth Rates */}
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-gray-700 mb-4">
              Specialty-Specific Growth Rates (Annual %)
            </h4>
            
            {specialties.map(specialty => (
              <div key={specialty.id} className="mb-6 bg-gray-50 rounded-lg p-4">
                <h5 className="font-medium text-gray-900 mb-3">{specialty.name}</h5>
                
                {editedScenario.serviceType === 'outpatients' ? (
                  // Outpatients: Complex structure
                  <div className="space-y-4">
                    <div>
                      <div className="text-sm text-gray-700 font-medium mb-2">First Appointments</div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs text-gray-600 block mb-1">Consultant</label>
                          <div className="flex items-center gap-2">
                            <input
                              type="range"
                              min="-5"
                              max="20"
                              step="0.5"
                              value={editedScenario.growthRates.specialties[specialty.id]?.first?.consultant || 5}
                              onChange={(e) => handleSpecialtyGrowthChange(specialty.id, e.target.value, 'first', 'consultant')}
                              className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                            />
                            <span className="text-sm font-semibold text-gray-900 w-12 text-right">
                              {editedScenario.growthRates.specialties[specialty.id]?.first?.consultant || 5}%
                            </span>
                          </div>
                        </div>
                        <div>
                          <label className="text-xs text-gray-600 block mb-1">Non-Consultant</label>
                          <div className="flex items-center gap-2">
                            <input
                              type="range"
                              min="-5"
                              max="20"
                              step="0.5"
                              value={editedScenario.growthRates.specialties[specialty.id]?.first?.nonConsultant || 5}
                              onChange={(e) => handleSpecialtyGrowthChange(specialty.id, e.target.value, 'first', 'nonConsultant')}
                              className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                            />
                            <span className="text-sm font-semibold text-gray-900 w-12 text-right">
                              {editedScenario.growthRates.specialties[specialty.id]?.first?.nonConsultant || 5}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="text-sm text-gray-700 font-medium mb-2">Follow-Up Appointments</div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs text-gray-600 block mb-1">Consultant</label>
                          <div className="flex items-center gap-2">
                            <input
                              type="range"
                              min="-5"
                              max="20"
                              step="0.5"
                              value={editedScenario.growthRates.specialties[specialty.id]?.followUp?.consultant || 5}
                              onChange={(e) => handleSpecialtyGrowthChange(specialty.id, e.target.value, 'followUp', 'consultant')}
                              className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                            />
                            <span className="text-sm font-semibold text-gray-900 w-12 text-right">
                              {editedScenario.growthRates.specialties[specialty.id]?.followUp?.consultant || 5}%
                            </span>
                          </div>
                        </div>
                        <div>
                          <label className="text-xs text-gray-600 block mb-1">Non-Consultant</label>
                          <div className="flex items-center gap-2">
                            <input
                              type="range"
                              min="-5"
                              max="20"
                              step="0.5"
                              value={editedScenario.growthRates.specialties[specialty.id]?.followUp?.nonConsultant || 5}
                              onChange={(e) => handleSpecialtyGrowthChange(specialty.id, e.target.value, 'followUp', 'nonConsultant')}
                              className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                            />
                            <span className="text-sm font-semibold text-gray-900 w-12 text-right">
                              {editedScenario.growthRates.specialties[specialty.id]?.followUp?.nonConsultant || 5}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  // Theatres: Simple structure
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min="-5"
                      max="20"
                      step="0.5"
                      value={editedScenario.growthRates.specialties[specialty.id] || 5}
                      onChange={(e) => handleSpecialtyGrowthChange(specialty.id, e.target.value)}
                      className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                    <span className="text-xl font-bold text-gray-900 w-16 text-right">
                      {editedScenario.growthRates.specialties[specialty.id] || 5}%
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              onClick={handleSave}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
            >
              <Save size={18} />
              {isNew ? 'Create Scenario' : 'Save Changes'}
            </button>
            <button
              onClick={onCancel}
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

ScenarioEditor.propTypes = {
  scenario: PropTypes.object,
  baselineData: PropTypes.object,
  serviceType: PropTypes.oneOf(['outpatients', 'theatres']),
  onSave: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  isNew: PropTypes.bool
};

export default ScenarioEditor;

