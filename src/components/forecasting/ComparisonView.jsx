import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useScenarioComparison } from '../../hooks/useForecastData';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import PropTypes from 'prop-types';

/**
 * ComparisonView Component
 * Displays side-by-side comparison of multiple scenarios
 */
const ComparisonView = ({ scenarios, selectedScenarioIds, onScenarioSelectionChange }) => {
  const [compareYear, setCompareYear] = useState(5);

  const { data: comparison, isLoading, isError, error } = useScenarioComparison(
    selectedScenarioIds,
    compareYear
  );

  // Color palette for scenarios
  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  if (selectedScenarioIds.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
        <p className="text-gray-600 mb-4">Select at least one scenario to compare</p>
        <p className="text-sm text-gray-500">Use the checkboxes below to select scenarios</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorMessage 
        title="Failed to load comparison"
        message={error?.message || 'Unable to compare selected scenarios'}
      />
    );
  }

  if (!comparison) {
    return null;
  }

  const serviceType = comparison.serviceType;

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Scenario Comparison</h2>
        <p className="text-gray-600">Comparing {selectedScenarioIds.length} scenarios at year {compareYear}</p>
      </div>

      {/* Year Selector */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Comparison Year
        </label>
        <div className="flex gap-2">
          {[1, 2, 3, 5].map(year => (
            <button
              key={year}
              onClick={() => setCompareYear(year)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                compareYear === year
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Year {year}
            </button>
          ))}
        </div>
      </div>

      {/* Scenario Selection */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
        <div className="font-semibold text-blue-900 mb-3">Select scenarios to compare:</div>
        <div className="flex flex-wrap gap-2">
          {scenarios.map(scenario => (
            <label
              key={scenario.id}
              className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-gray-200 rounded-lg cursor-pointer hover:border-blue-300 transition-colors"
            >
              <input
                type="checkbox"
                checked={selectedScenarioIds.includes(scenario.id)}
                onChange={(e) => {
                  if (e.target.checked) {
                    onScenarioSelectionChange([...selectedScenarioIds, scenario.id]);
                  } else {
                    onScenarioSelectionChange(selectedScenarioIds.filter(id => id !== scenario.id));
                  }
                }}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">{scenario.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Bar Chart Comparison */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          Demand Comparison by Specialty (Year {compareYear})
        </h3>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={comparison.comparisonBySpecialty}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="specialty" />
            <YAxis />
            <Tooltip />
            <Legend />
            {comparison.scenarios.map((scenarioData, idx) => (
              <Bar 
                key={scenarioData.scenarioId}
                dataKey={scenarioData.scenarioName} 
                fill={colors[idx % colors.length]} 
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Summary Comparison Table */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Summary Comparison</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-300">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Metric</th>
                {comparison.scenarios.map(scenarioData => (
                  <th key={scenarioData.scenarioId} className="text-left py-3 px-4 font-semibold text-gray-700">
                    {scenarioData.scenarioName}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-200">
                <td className="py-3 px-4 font-medium text-gray-900">
                  Total Demand (Year {compareYear})
                </td>
                {comparison.scenarios.map(scenarioData => (
                  <td key={scenarioData.scenarioId} className="py-3 px-4 text-gray-700">
                    {scenarioData.totalDemand?.toLocaleString() || 'N/A'}
                  </td>
                ))}
              </tr>

              <tr className="border-b border-gray-200">
                <td className="py-3 px-4 font-medium text-gray-900">
                  Additional Consultants Required
                </td>
                {comparison.scenarios.map(scenarioData => (
                  <td key={scenarioData.scenarioId} className="py-3 px-4 font-bold text-blue-600">
                    +{scenarioData.additionalStaffRequired?.consultants || 0}
                  </td>
                ))}
              </tr>

              {serviceType === 'outpatients' && (
                <tr className="border-b border-gray-200">
                  <td className="py-3 px-4 font-medium text-gray-900">
                    Additional Non-Consultants Required
                  </td>
                  {comparison.scenarios.map(scenarioData => (
                    <td key={scenarioData.scenarioId} className="py-3 px-4 font-bold text-blue-600">
                      +{scenarioData.additionalStaffRequired?.nonConsultants || 0}
                    </td>
                  ))}
                </tr>
              )}

              <tr>
                <td className="py-3 px-4 font-medium text-gray-900">Capacity Gap</td>
                {comparison.scenarios.map(scenarioData => (
                  <td key={scenarioData.scenarioId} className="py-3 px-4 font-bold text-red-600">
                    {scenarioData.capacityGap?.toLocaleString() || 0}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed Specialty Comparison */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          Specialty-Level Comparison (Year {compareYear})
        </h3>
        
        <div className="space-y-6">
          {comparison.comparisonBySpecialty.map((specialtyData, idx) => (
            <div key={idx} className="border-b border-gray-200 pb-6 last:border-0">
              <h4 className="font-bold text-gray-900 mb-4">{specialtyData.specialty}</h4>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-300">
                      <th className="text-left py-2 px-3 text-sm font-semibold text-gray-700">Scenario</th>
                      <th className="text-left py-2 px-3 text-sm font-semibold text-gray-700">Demand</th>
                      <th className="text-left py-2 px-3 text-sm font-semibold text-gray-700">
                        {serviceType === 'outpatients' ? 'Consultants' : 'Staff'}
                      </th>
                      {serviceType === 'outpatients' && (
                        <th className="text-left py-2 px-3 text-sm font-semibold text-gray-700">Non-Consultants</th>
                      )}
                      <th className="text-left py-2 px-3 text-sm font-semibold text-gray-700">Capacity Gap</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparison.scenarios.map(scenarioData => {
                      const specialtyBreakdown = scenarioData.specialtyBreakdown?.find(
                        s => s.name === specialtyData.specialty
                      );
                      
                      if (!specialtyBreakdown) return null;

                      return (
                        <tr key={scenarioData.scenarioId} className="border-b border-gray-100">
                          <td className="py-2 px-3 text-sm font-medium text-gray-900">
                            {scenarioData.scenarioName}
                          </td>
                          <td className="py-2 px-3 text-sm text-gray-700">
                            {specialtyBreakdown.demand?.toLocaleString() || 'N/A'}
                          </td>
                          <td className="py-2 px-3 text-sm font-semibold text-blue-600">
                            {specialtyBreakdown.requiredStaff?.consultants || 0}
                            {specialtyBreakdown.additionalStaff?.consultants > 0 && 
                              ` (+${specialtyBreakdown.additionalStaff.consultants})`
                            }
                          </td>
                          {serviceType === 'outpatients' && (
                            <td className="py-2 px-3 text-sm font-semibold text-blue-600">
                              {specialtyBreakdown.requiredStaff?.nonConsultants || 0}
                              {specialtyBreakdown.additionalStaff?.nonConsultants > 0 && 
                                ` (+${specialtyBreakdown.additionalStaff.nonConsultants})`
                              }
                            </td>
                          )}
                          <td className="py-2 px-3 text-sm font-semibold text-red-600">
                            {specialtyBreakdown.capacityGap?.toLocaleString() || 0}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

ComparisonView.propTypes = {
  scenarios: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    serviceType: PropTypes.oneOf(['outpatients', 'theatres']).isRequired
  })).isRequired,
  selectedScenarioIds: PropTypes.arrayOf(PropTypes.string).isRequired,
  onScenarioSelectionChange: PropTypes.func.isRequired
};

export default ComparisonView;

