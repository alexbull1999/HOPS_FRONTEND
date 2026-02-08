import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useProjections } from '../../hooks/useForecastData';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import { generateTimelineData } from '../../utils/projectionCalculations';
import PropTypes from 'prop-types';

/**
 * ProjectionView Component
 * Displays projections for a single scenario
 */
const ProjectionView = ({ scenario, specialtyFilter = null }) => {
  const { data: projections, isLoading, isError, error } = useProjections(scenario?.id, specialtyFilter);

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
        title="Failed to load projections"
        message={error?.message || 'Unable to calculate projections for this scenario'}
      />
    );
  }

  if (!projections) {
    return null;
  }

  // Generate timeline data for chart
  const timelineData = generateTimelineData(projections);

  // Get final year data for summary
  const finalYear = projections.summary;
  const serviceType = projections.serviceType;

  // Color palette for specialties
  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{scenario.name}</h2>
        <p className="text-gray-600">{scenario.description}</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">
            Total Demand (Year {scenario.timeHorizon})
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {(finalYear[`totalDemandYear${scenario.timeHorizon}`] || finalYear.totalDemandYear5)?.toLocaleString() || 'N/A'}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            +{finalYear.totalGrowth?.toFixed(1) || 0}% vs current
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">Additional Staff Needed</div>
          <div className="text-2xl font-bold text-gray-900">
            +{finalYear.additionalStaffRequired?.consultants || 0}
            {serviceType === 'outpatients' && finalYear.additionalStaffRequired?.nonConsultants > 0 && 
              ` / +${finalYear.additionalStaffRequired.nonConsultants}`
            }
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {serviceType === 'outpatients' ? 'Consultants / Non-consultants' : 'Consultants'}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">Highest Growth Specialty</div>
          <div className="text-2xl font-bold text-gray-900">
            {projections.specialties.reduce((max, s) => {
              const sGrowth = ((s.projectionsByYear[scenario.timeHorizon].demand.total || s.projectionsByYear[scenario.timeHorizon].demand.totalOperations) / 
                              (s.currentDemand.total || s.currentDemand.totalOperations) - 1) * 100;
              const maxGrowth = ((max.projectionsByYear[scenario.timeHorizon].demand.total || max.projectionsByYear[scenario.timeHorizon].demand.totalOperations) / 
                                (max.currentDemand.total || max.currentDemand.totalOperations) - 1) * 100;
              return sGrowth > maxGrowth ? s : max;
            }).name}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {(((projections.specialties.reduce((max, s) => {
              const sGrowth = ((s.projectionsByYear[scenario.timeHorizon].demand.total || s.projectionsByYear[scenario.timeHorizon].demand.totalOperations) / 
                              (s.currentDemand.total || s.currentDemand.totalOperations) - 1) * 100;
              const maxGrowth = ((max.projectionsByYear[scenario.timeHorizon].demand.total || max.projectionsByYear[scenario.timeHorizon].demand.totalOperations) / 
                                (max.currentDemand.total || max.currentDemand.totalOperations) - 1) * 100;
              return sGrowth > maxGrowth ? s : max;
            }).projectionsByYear[scenario.timeHorizon].demand.total || 
            projections.specialties.reduce((max, s) => {
              const sGrowth = ((s.projectionsByYear[scenario.timeHorizon].demand.total || s.projectionsByYear[scenario.timeHorizon].demand.totalOperations) / 
                              (s.currentDemand.total || s.currentDemand.totalOperations) - 1) * 100;
              const maxGrowth = ((max.projectionsByYear[scenario.timeHorizon].demand.total || max.projectionsByYear[scenario.timeHorizon].demand.totalOperations) / 
                                (max.currentDemand.total || max.currentDemand.totalOperations) - 1) * 100;
              return sGrowth > maxGrowth ? s : max;
            }).projectionsByYear[scenario.timeHorizon].demand.totalOperations) / 
            (projections.specialties.reduce((max, s) => {
              const sGrowth = ((s.projectionsByYear[scenario.timeHorizon].demand.total || s.projectionsByYear[scenario.timeHorizon].demand.totalOperations) / 
                              (s.currentDemand.total || s.currentDemand.totalOperations) - 1) * 100;
              const maxGrowth = ((max.projectionsByYear[scenario.timeHorizon].demand.total || max.projectionsByYear[scenario.timeHorizon].demand.totalOperations) / 
                                (max.currentDemand.total || max.currentDemand.totalOperations) - 1) * 100;
              return sGrowth > maxGrowth ? s : max;
            }).currentDemand.total || 
            projections.specialties.reduce((max, s) => {
              const sGrowth = ((s.projectionsByYear[scenario.timeHorizon].demand.total || s.projectionsByYear[scenario.timeHorizon].demand.totalOperations) / 
                              (s.currentDemand.total || s.currentDemand.totalOperations) - 1) * 100;
              const maxGrowth = ((max.projectionsByYear[scenario.timeHorizon].demand.total || max.projectionsByYear[scenario.timeHorizon].demand.totalOperations) / 
                                (max.currentDemand.total || max.currentDemand.totalOperations) - 1) * 100;
              return sGrowth > maxGrowth ? s : max;
            }).currentDemand.totalOperations) - 1) * 100).toFixed(1)}% growth
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">
            Capacity Gap (Year {scenario.timeHorizon})
          </div>
          <div className="text-2xl font-bold text-red-600">
            {finalYear.capacityGap?.toLocaleString() || 0}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {serviceType === 'outpatients' ? 'Additional appointments' : 'Additional operations'}
          </div>
        </div>
      </div>

      {/* Timeline Chart */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Demand Projection Over Time</h3>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={timelineData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" />
            <YAxis />
            <Tooltip />
            <Legend />
            {projections.specialties.map((specialty, idx) => (
              <Line 
                key={specialty.id}
                type="monotone" 
                dataKey={specialty.name} 
                stroke={colors[idx % colors.length]} 
                strokeWidth={2} 
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Specialty Breakdown */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          Specialty Breakdown - Year {scenario.timeHorizon} Projections
        </h3>
        
        <div className="space-y-6">
          {projections.specialties.map((specialty) => {
            const finalYearData = specialty.projectionsByYear[scenario.timeHorizon];
            const currentDemandTotal = specialty.currentDemand.total || specialty.currentDemand.totalOperations;
            const finalDemandTotal = finalYearData.demand.total || finalYearData.demand.totalOperations;
            const growthPercent = ((finalDemandTotal / currentDemandTotal - 1) * 100).toFixed(1);
            
            return (
              <div key={specialty.id} className="border-b border-gray-200 pb-6 last:border-0">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="font-bold text-gray-900">{specialty.name}</h4>
                    <p className="text-sm text-gray-600">+{growthPercent}% growth over {scenario.timeHorizon} years</p>
                  </div>
                  <div className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-semibold">
                    +{finalYearData.additionalStaff.consultants} 
                    {serviceType === 'outpatients' && finalYearData.additionalStaff.nonConsultants > 0 && 
                      ` / +${finalYearData.additionalStaff.nonConsultants}`
                    } staff needed
                  </div>
                </div>

                {serviceType === 'outpatients' ? (
                  // Outpatients: Detailed breakdown
                  <div className="space-y-4">
                    <div className="grid grid-cols-5 gap-4">
                      <div>
                        <div className="text-xs text-gray-500 mb-1">Current Demand</div>
                        <div className="text-lg font-bold text-gray-900">{currentDemandTotal.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 mb-1">Year {scenario.timeHorizon} Demand</div>
                        <div className="text-lg font-bold text-gray-900">{finalDemandTotal.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 mb-1">Current Staff</div>
                        <div className="text-lg font-bold text-gray-900">
                          {specialty.currentStaff.consultants} / {specialty.currentStaff.nonConsultants}
                        </div>
                        <div className="text-xs text-gray-500">Consultants / Non-consultants</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 mb-1">Required Staff</div>
                        <div className="text-lg font-bold text-gray-900">
                          {finalYearData.requiredStaff.consultants} / {finalYearData.requiredStaff.nonConsultants}
                        </div>
                        <div className="text-xs text-gray-500">Consultants / Non-consultants</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 mb-1">Utilization (Current Staff)</div>
                        <div className={`text-lg font-bold ${finalYearData.utilizationRate > 100 ? 'text-red-600' : 'text-gray-900'}`}>
                          {finalYearData.utilizationRate}%
                        </div>
                        <div className="text-xs text-gray-500">vs Year {scenario.timeHorizon} demand</div>
                      </div>
                    </div>

                    {/* Demand breakdown */}
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="text-sm font-semibold text-gray-700 mb-3">Demand Breakdown (Year {scenario.timeHorizon})</div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-xs text-gray-600 mb-2">First Appointments</div>
                          <div className="space-y-1">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Consultant:</span>
                              <span className="font-semibold">{finalYearData.demand.first.consultant.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Non-consultant:</span>
                              <span className="font-semibold">{finalYearData.demand.first.nonConsultant.toLocaleString()}</span>
                            </div>
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-600 mb-2">Follow-Up Appointments</div>
                          <div className="space-y-1">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Consultant:</span>
                              <span className="font-semibold">{finalYearData.demand.followUp.consultant.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Non-consultant:</span>
                              <span className="font-semibold">{finalYearData.demand.followUp.nonConsultant.toLocaleString()}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  // Theatres: Simple breakdown
                  <div className="grid grid-cols-5 gap-4">
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Current Operations</div>
                      <div className="text-lg font-bold text-gray-900">{currentDemandTotal.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Year {scenario.timeHorizon} Operations</div>
                      <div className="text-lg font-bold text-gray-900">{finalDemandTotal.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Current Staff</div>
                      <div className="text-lg font-bold text-gray-900">{specialty.currentStaff.consultants}</div>
                      <div className="text-xs text-gray-500">Consultants</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Required Staff</div>
                      <div className="text-lg font-bold text-gray-900">{finalYearData.requiredStaff.consultants}</div>
                      <div className="text-xs text-gray-500">Consultants</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Utilization (Current Staff)</div>
                      <div className={`text-lg font-bold ${finalYearData.utilizationRate > 100 ? 'text-red-600' : 'text-gray-900'}`}>
                        {finalYearData.utilizationRate}%
                      </div>
                      <div className="text-xs text-gray-500">vs Year {scenario.timeHorizon} demand</div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

ProjectionView.propTypes = {
  scenario: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    description: PropTypes.string,
    timeHorizon: PropTypes.number.isRequired,
    serviceType: PropTypes.oneOf(['outpatients', 'theatres']).isRequired
  }).isRequired,
  specialtyFilter: PropTypes.string
};

export default ProjectionView;

