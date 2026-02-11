import { useState, useMemo, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useProjections, useBaselineData } from '../../hooks/useForecastData';
import { useTrustData } from '../../hooks/useDashboardData';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import { generateTimelineData, calculateProjections, calculateCurrentUtilization, calculateOutpatientsProjections, calculateTheatresProjections } from '../../utils/projectionCalculations';
import { DATE_RANGES } from '../../utils/constants';
import PropTypes from 'prop-types';

/**
 * ProjectionView Component
 * Displays projections for a single scenario with adjustable utilization
 */
const ProjectionView = ({ scenario, specialtyFilter = null }) => {
  const { data: projections, isLoading: projectionsLoading, isError, error } = useProjections(scenario?.id, specialtyFilter);
  
  // Fetch baseline data for recalculation
  const { data: baselineData, isLoading: baselineLoading } = useBaselineData({
    serviceType: scenario?.serviceType,
    specialty: specialtyFilter
  });
  
  // Fetch dashboard data to get current utilization metrics
  const { data: dashboardData } = useTrustData(
    scenario?.serviceType || 'outpatients', 
    DATE_RANGES.CURRENT
  );

  const isLoading = projectionsLoading || baselineLoading;

  // State for per-specialty utilization adjustments
  // Key: specialty ID, Value: target utilization percentage
  const [specialtyUtilizations, setSpecialtyUtilizations] = useState({});

  // Calculate current utilization per specialty from dashboard metrics
  const specialtyCurrentUtilizations = useMemo(() => {
    if (!dashboardData || !dashboardData.specialties || !baselineData) return {};
    
    const utilizationMap = {};
    dashboardData.specialties.forEach(s => {
      utilizationMap[s.id] = calculateCurrentUtilization(s.metrics, scenario?.serviceType);
    });
    
    return utilizationMap;
  }, [dashboardData, scenario?.serviceType, baselineData]);

  // Initialize specialty utilizations to their current values
  useEffect(() => {
    if (Object.keys(specialtyCurrentUtilizations).length > 0 && Object.keys(specialtyUtilizations).length === 0) {
      setSpecialtyUtilizations({ ...specialtyCurrentUtilizations });
    }
  }, [specialtyCurrentUtilizations, specialtyUtilizations]);

  // Debug logging (must be before any conditional returns)
  useEffect(() => {
    console.log('=== ProjectionView Debug ===');
    console.log('Scenario:', scenario);
    console.log('Baseline Data:', baselineData);
    if (baselineData?.theatres?.specialties) {
      console.log('Theatres specialty sample:', baselineData.theatres.specialties[0]);
    }
    if (baselineData?.outpatients?.specialties) {
      console.log('Outpatients specialty sample:', baselineData.outpatients.specialties[0]);
    }
    console.log('Projections:', projections);
    console.log('Specialty Current Utilizations:', specialtyCurrentUtilizations);
    console.log('Specialty Target Utilizations:', specialtyUtilizations);
  }, [scenario, baselineData, projections, specialtyCurrentUtilizations, specialtyUtilizations]);

  // Recalculate projections with per-specialty adjusted utilization
  const adjustedProjections = useMemo(() => {
    // If we don't have baseline data yet, use the backend projections
    if (!baselineData || !scenario || Object.keys(specialtyUtilizations).length === 0) {
      return projections;
    }

    // Recalculate each specialty with its own utilization
    try {
      const serviceType = scenario.serviceType;
      const serviceData = baselineData[serviceType];
      
      if (!serviceData) return projections;

      // Calculate projections for each specialty with their individual utilization
      const specialtyProjections = serviceData.specialties.map(specialty => {
        const currentUtil = specialtyCurrentUtilizations[specialty.id] || 100;
        const targetUtil = specialtyUtilizations[specialty.id] || currentUtil;
        const growthConfig = scenario.growthRates.specialties?.[specialty.id] || 
                             { overall: scenario.growthRates.overall };

        let projectionsByYear;
        
        if (serviceType === 'outpatients') {
          projectionsByYear = calculateOutpatientsProjections(
            specialty,
            growthConfig,
            scenario.timeHorizon,
            targetUtil,
            currentUtil
          );
        } else if (serviceType === 'theatres') {
          const growthRate = typeof growthConfig === 'number' 
            ? growthConfig 
            : growthConfig.overall || scenario.growthRates.overall;
          
          projectionsByYear = calculateTheatresProjections(
            specialty,
            growthRate,
            scenario.timeHorizon,
            targetUtil,
            currentUtil
          );
        }

        return {
          id: specialty.id,
          name: specialty.name,
          currentDemand: specialty.demand,
          currentStaff: specialty.staff,
          projectionsByYear
        };
      });

      // Calculate summary from all specialties
      const finalYear = scenario.timeHorizon;
      const summary = specialtyProjections.reduce((acc, specialty) => {
        const finalYearData = specialty.projectionsByYear[finalYear];
        const baselineData = specialty.projectionsByYear[0];

        const baselineDemand = serviceType === 'outpatients' 
          ? baselineData.demand.total 
          : baselineData.demand.totalOperations;
        
        const finalDemand = serviceType === 'outpatients'
          ? finalYearData.demand.total
          : finalYearData.demand.totalOperations;

        acc.totalDemandYear0 += baselineDemand;
        acc.totalDemandYearFinal += finalDemand;
        acc.capacityGap += finalYearData.capacityGap;

        // Sum additional staff
        if (serviceType === 'outpatients') {
          acc.additionalStaffRequired.consultants += finalYearData.additionalStaff.consultants;
          acc.additionalStaffRequired.nonConsultants += finalYearData.additionalStaff.nonConsultants;
        } else {
          acc.additionalStaffRequired.consultants += finalYearData.additionalStaff.consultants;
        }

        return acc;
      }, {
        totalDemandYear0: 0,
        totalDemandYearFinal: 0,
        capacityGap: 0,
        additionalStaffRequired: serviceType === 'outpatients' 
          ? { consultants: 0, nonConsultants: 0 }
          : { consultants: 0 }
      });

      summary.totalGrowth = summary.totalDemandYear0 > 0
        ? Math.round(((summary.totalDemandYearFinal / summary.totalDemandYear0) - 1) * 1000) / 10
        : 0;

      return {
        scenarioId: scenario.id,
        scenarioName: scenario.name,
        serviceType: scenario.serviceType,
        timeHorizon: scenario.timeHorizon,
        generatedAt: new Date().toISOString(),
        specialties: specialtyProjections,
        summary
      };
    } catch (err) {
      console.error('Error recalculating projections:', err);
      return projections; // Fall back to original
    }
  }, [baselineData, scenario, specialtyUtilizations, specialtyCurrentUtilizations, projections]);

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

  if (!projections || !adjustedProjections) {
    return null;
  }

  // Generate timeline data for chart
  const timelineData = generateTimelineData(adjustedProjections);

  // Get final year data for summary
  const finalYear = adjustedProjections.summary;
  const serviceType = adjustedProjections.serviceType;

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
            {finalYear?.totalDemandYearFinal?.toLocaleString() || 'N/A'}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            +{finalYear?.totalGrowth?.toFixed(1) || 0}% vs current
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">Additional Staff Needed</div>
          <div className="text-2xl font-bold text-gray-900">
            +{finalYear?.additionalStaffRequired?.consultants || 0}
            {serviceType === 'outpatients' && (finalYear?.additionalStaffRequired?.nonConsultants || 0) > 0 && 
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
            {finalYear?.capacityGap?.toLocaleString() || 0}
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
            {adjustedProjections.specialties.map((specialty, idx) => (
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
          {adjustedProjections.specialties.map((specialty) => {
            const finalYearData = specialty.projectionsByYear[scenario.timeHorizon];
            const currentDemandTotal = specialty.currentDemand.total || specialty.currentDemand.totalOperations;
            const finalDemandTotal = finalYearData.demand.total || finalYearData.demand.totalOperations;
            const growthPercent = ((finalDemandTotal / currentDemandTotal - 1) * 100).toFixed(1);
            
            const currentUtil = specialtyCurrentUtilizations[specialty.id] || 100;
            const targetUtil = specialtyUtilizations[specialty.id] || currentUtil;
            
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

                {/* Utilization Slider for this specialty */}
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-sm font-semibold text-gray-700">Productivity Scenario</div>
                    <div className="text-lg font-bold text-blue-600">{targetUtil}%</div>
                  </div>
                  <div className="flex justify-between text-xs text-gray-600 mb-2">
                    <span>Current ({currentUtil}%)</span>
                    <span>Optimal (100%)</span>
                  </div>
                  <input
                    type="range"
                    min={currentUtil}
                    max={100}
                    value={targetUtil}
                    onChange={(e) => {
                      const newValue = parseInt(e.target.value);
                      setSpecialtyUtilizations(prev => ({
                        ...prev,
                        [specialty.id]: newValue
                      }));
                    }}
                    className="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer slider"
                    style={{
                      background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${((targetUtil - currentUtil) / (100 - currentUtil)) * 100}%, #dbeafe ${((targetUtil - currentUtil) / (100 - currentUtil)) * 100}%, #dbeafe 100%)`
                    }}
                  />
                  <div className="text-xs text-gray-500 mt-2">
                    {targetUtil === currentUtil 
                      ? 'Maintaining current productivity' 
                      : `${Math.round((targetUtil / currentUtil - 1) * 100)}% efficiency improvement`}
                  </div>
                </div>

                {serviceType === 'outpatients' ? (
                  // Outpatients: Detailed breakdown
                  <div className="space-y-4">
                    <div className="grid grid-cols-4 gap-6">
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
                          {specialty.currentStaff.consultants}
                        </div>
                        <div className="text-xs text-gray-500">Consultants</div>
                        <div className="text-lg font-bold text-gray-900 mt-1">
                          {specialty.currentStaff.nonConsultants}
                        </div>
                        <div className="text-xs text-gray-500">Non-consultants</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 mb-1">Required Staff</div>
                        <div className="text-lg font-bold text-gray-900">
                          {finalYearData.requiredStaff.consultants}
                        </div>
                        <div className="text-xs text-gray-500">Consultants</div>
                        <div className="text-lg font-bold text-gray-900 mt-1">
                          {finalYearData.requiredStaff.nonConsultants}
                        </div>
                        <div className="text-xs text-gray-500">Non-consultants</div>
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
                  <div className="grid grid-cols-4 gap-6">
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

