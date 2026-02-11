/**
 * Projection Calculations Utility
 * Handles client-side calculations for demand forecasting projections
 * 
 * Uses simplified capacity model based on patients per year (from 12-month actuals)
 * rather than clinic-based calculations.
 */

/**
 * Calculate current utilization rate from dashboard metrics
 * @param {Object} dashboardMetrics - Dashboard API metrics for the specialty
 * @param {string} serviceType - 'outpatients' or 'theatres'
 * @returns {number} Current utilization percentage (0-100)
 */
export const calculateCurrentUtilization = (dashboardMetrics, serviceType) => {
  if (!dashboardMetrics) return 100;

  // Get the relevant metric based on service type
  const metric = serviceType === 'outpatients' 
    ? dashboardMetrics.patientsPerClinic 
    : dashboardMetrics.patientsPerSession;

  if (!metric) return 100;

  // Get target (use whichever is not null)
  const target = metric.target ?? metric.benchmark;
  const actual = metric.actual;

  // If no target or no actual data, assume 100% utilization
  if (!target || !actual || target === 0) return 100;

  // Calculate utilization as actual/target percentage
  const utilization = (actual / target) * 100;

  // Cap at 100% (don't show >100% as current utilization)
  return Math.min(100, Math.round(utilization));
};

/**
 * Calculate projections for outpatients service type
 * @param {Object} specialty - Specialty baseline data
 * @param {Object} growthRates - Growth rates for this specialty
 * @param {number} timeHorizon - Number of years to project
 * @param {number} targetUtilization - Target utilization percentage (e.g., 100 for 100%)
 * @param {number} currentUtilization - Current utilization percentage (e.g., 86 for 86%)
 * @returns {Array} Year-by-year projections
 */
export const calculateOutpatientsProjections = (specialty, growthRates, timeHorizon, targetUtilization = 100, currentUtilization = 100) => {
  const projections = [];
  const currentYear = new Date().getFullYear();

  // Base capacity per staff member (from 12-month actual performance at current utilization)
  const consultantPatientsPerYear = specialty.productivity.consultantPatientsPerYear || 0;
  const nonConsultantPatientsPerYear = specialty.productivity.nonConsultantPatientsPerYear || 0;

  // Utilization adjustment factor
  // If current utilization is 86% and we want 100%, multiply capacity by 100/86 = 1.16
  // If we maintain current utilization (86%), multiply by 86/86 = 1.0 (no change)
  const utilizationFactor = currentUtilization > 0 ? targetUtilization / currentUtilization : 1;

  // Year 0 is the baseline
  projections.push({
    year: 0,
    yearLabel: currentYear.toString(),
    demand: { ...specialty.demand },
    requiredStaff: { ...specialty.staff },
    additionalStaff: { consultants: 0, nonConsultants: 0 },
    capacityGap: 0,
    utilizationRate: 100,
    targetUtilization: targetUtilization
  });

  // Calculate for each year
  for (let year = 1; year <= timeHorizon; year++) {
    const previousYear = projections[year - 1];
    
    // Calculate demand growth
    const demand = {
      first: {
        consultant: Math.round(
          previousYear.demand.first.consultant * (1 + (growthRates.first?.consultant || growthRates.overall || 0) / 100)
        ),
        nonConsultant: Math.round(
          previousYear.demand.first.nonConsultant * (1 + (growthRates.first?.nonConsultant || growthRates.overall || 0) / 100)
        )
      },
      followUp: {
        consultant: Math.round(
          previousYear.demand.followUp.consultant * (1 + (growthRates.followUp?.consultant || growthRates.overall || 0) / 100)
        ),
        nonConsultant: Math.round(
          previousYear.demand.followUp.nonConsultant * (1 + (growthRates.followUp?.nonConsultant || growthRates.overall || 0) / 100)
        )
      }
    };

    // Calculate total demand
    demand.total = 
      demand.first.consultant + 
      demand.first.nonConsultant + 
      demand.followUp.consultant + 
      demand.followUp.nonConsultant;

    // Calculate additional demand (new patients compared to baseline)
    const baselineDemand = specialty.demand.total;
    const additionalDemandTotal = demand.total - baselineDemand;
    
    const consultantDemand = demand.first.consultant + demand.followUp.consultant;
    const nonConsultantDemand = demand.first.nonConsultant + demand.followUp.nonConsultant;
    
    const baselineConsultantDemand = specialty.demand.first.consultant + specialty.demand.followUp.consultant;
    const baselineNonConsultantDemand = specialty.demand.first.nonConsultant + specialty.demand.followUp.nonConsultant;
    
    const additionalConsultantDemand = consultantDemand - baselineConsultantDemand;
    const additionalNonConsultantDemand = nonConsultantDemand - baselineNonConsultantDemand;

    // Calculate capacity PER individual staff member based on ACTUAL current performance
    // The backend provides theoretical capacity, but we should use actual current demand
    // to represent what staff are actually achieving
    const actualCapacityPerConsultant = specialty.staff.consultants > 0 
      ? baselineConsultantDemand / specialty.staff.consultants 
      : 0;
    const actualCapacityPerNonConsultant = specialty.staff.nonConsultants > 0 
      ? baselineNonConsultantDemand / specialty.staff.nonConsultants 
      : 0;

    // Apply utilization adjustment
    // If improving from current utilization to target (e.g., 86% to 100%), each staff member can handle more
    const adjustedCapacityPerConsultant = actualCapacityPerConsultant * utilizationFactor;
    const adjustedCapacityPerNonConsultant = actualCapacityPerNonConsultant * utilizationFactor;

    // Calculate additional staff needed based on additional demand
    const additionalStaff = {
      consultants: adjustedCapacityPerConsultant > 0 && additionalConsultantDemand > 0
        ? Math.ceil(additionalConsultantDemand / adjustedCapacityPerConsultant) 
        : 0,
      nonConsultants: adjustedCapacityPerNonConsultant > 0 && additionalNonConsultantDemand > 0
        ? Math.ceil(additionalNonConsultantDemand / adjustedCapacityPerNonConsultant) 
        : 0
    };

    // Required staff = current staff + additional staff
    const requiredStaff = {
      consultants: specialty.staff.consultants + additionalStaff.consultants,
      nonConsultants: specialty.staff.nonConsultants + additionalStaff.nonConsultants
    };

    // Calculate capacity with current staff at current productivity
    const currentCapacity = 
      (specialty.staff.consultants * consultantPatientsPerYear) +
      (specialty.staff.nonConsultants * nonConsultantPatientsPerYear);

    const capacityGap = Math.max(0, demand.total - currentCapacity);
    const utilizationRate = currentCapacity > 0 
      ? Math.round((demand.total / currentCapacity) * 100) 
      : 0;

    projections.push({
      year,
      yearLabel: (currentYear + year).toString(),
      demand,
      requiredStaff,
      additionalStaff,
      capacityGap,
      utilizationRate,
      targetUtilization: targetUtilization
    });
  }

  return projections;
};

/**
 * Calculate projections for theatres service type
 * @param {Object} specialty - Specialty baseline data
 * @param {number} growthRate - Growth rate percentage for this specialty
 * @param {number} timeHorizon - Number of years to project
 * @param {number} targetUtilization - Target utilization percentage (e.g., 100 for 100%)
 * @param {number} currentUtilization - Current utilization percentage (e.g., 86 for 86%)
 * @returns {Array} Year-by-year projections
 */
export const calculateTheatresProjections = (specialty, growthRate, timeHorizon, targetUtilization = 100, currentUtilization = 100) => {
  const projections = [];
  const currentYear = new Date().getFullYear();

  // Base capacity per staff member (from 12-month actual performance at current utilization)
  const consultantPatientsPerYear = specialty.productivity.consultantPatientsPerYear || 0;

  // Utilization adjustment factor
  // If current utilization is 86% and we want 100%, multiply capacity by 100/86 = 1.16
  const utilizationFactor = currentUtilization > 0 ? targetUtilization / currentUtilization : 1;

  // Year 0 is the baseline
  projections.push({
    year: 0,
    yearLabel: currentYear.toString(),
    demand: { totalOperations: specialty.demand.totalOperations },
    requiredStaff: { consultants: specialty.staff.consultants },
    additionalStaff: { consultants: 0 },
    capacityGap: 0,
    utilizationRate: 100,
    targetUtilization: targetUtilization
  });

  // Calculate for each year
  for (let year = 1; year <= timeHorizon; year++) {
    const previousYear = projections[year - 1];
    
    // Calculate demand growth
    const demand = {
      totalOperations: Math.round(
        previousYear.demand.totalOperations * (1 + growthRate / 100)
      )
    };

    // Calculate additional demand (new operations compared to baseline)
    const baselineDemand = specialty.demand.totalOperations;
    const additionalDemand = demand.totalOperations - baselineDemand;

    // Calculate capacity PER individual consultant based on ACTUAL current performance
    // The backend provides theoretical capacity, but we should use actual current demand
    // to represent what consultants are actually achieving
    const actualCapacityPerConsultant = specialty.staff.consultants > 0 
      ? baselineDemand / specialty.staff.consultants 
      : 0;

    // Apply utilization adjustment
    // If they improve from current to 100%, they can handle more
    const adjustedCapacityPerConsultant = actualCapacityPerConsultant * utilizationFactor;

    // Calculate additional staff needed based on additional demand
    const additionalStaff = {
      consultants: adjustedCapacityPerConsultant > 0 && additionalDemand > 0
        ? Math.ceil(additionalDemand / adjustedCapacityPerConsultant) 
        : 0
    };

    // Debug for theatres
    if (year === timeHorizon) {
      console.log(`\n=== ${specialty.name} Theatres Year ${year} ===`);
      console.log('Baseline operations:', baselineDemand);
      console.log('Year 5 operations:', demand.totalOperations);
      console.log('Additional operations:', additionalDemand);
      console.log('Current staff:', specialty.staff.consultants);
      console.log('Theoretical capacity from backend:', consultantPatientsPerYear, '(', (consultantPatientsPerYear / specialty.staff.consultants), 'per consultant)');
      console.log('Actual capacity per consultant (baseline/staff):', actualCapacityPerConsultant);
      console.log('Utilization factor:', utilizationFactor);
      console.log('Adjusted capacity per consultant:', adjustedCapacityPerConsultant);
      console.log('Division:', additionalDemand / adjustedCapacityPerConsultant);
      console.log('Additional staff (after Math.ceil):', additionalStaff.consultants);
      console.log('Required staff:', specialty.staff.consultants + additionalStaff.consultants);
    }

    // Required staff = current staff + additional staff
    const requiredStaff = {
      consultants: specialty.staff.consultants + additionalStaff.consultants
    };

    // Calculate capacity with current staff at current productivity
    const currentCapacity = specialty.staff.consultants * consultantPatientsPerYear;
    const capacityGap = Math.max(0, demand.totalOperations - currentCapacity);
    const utilizationRate = currentCapacity > 0 
      ? Math.round((demand.totalOperations / currentCapacity) * 100) 
      : 0;

    projections.push({
      year,
      yearLabel: (currentYear + year).toString(),
      demand,
      requiredStaff,
      additionalStaff,
      capacityGap,
      utilizationRate,
      targetUtilization: targetUtilization
    });
  }

  return projections;
};

/**
 * Calculate projections for a scenario
 * @param {Object} baselineData - Baseline data from API
 * @param {Object} scenario - Scenario configuration
 * @param {number} targetUtilization - Target utilization percentage (default 100)
 * @param {number} currentUtilization - Current utilization percentage (default 100)
 * @returns {Object} Projection data with summary and specialty breakdowns
 */
export const calculateProjections = (baselineData, scenario, targetUtilization = 100, currentUtilization = 100) => {
  const serviceType = scenario.serviceType;
  const serviceData = baselineData[serviceType];
  
  if (!serviceData) {
    throw new Error(`Invalid service type: ${serviceType}`);
  }

  const specialtyProjections = serviceData.specialties.map(specialty => {
    const growthConfig = scenario.growthRates.specialties?.[specialty.id] || 
                         { overall: scenario.growthRates.overall };

    let projectionsByYear;
    
    if (serviceType === 'outpatients') {
      projectionsByYear = calculateOutpatientsProjections(
        specialty,
        growthConfig,
        scenario.timeHorizon,
        targetUtilization,
        currentUtilization
      );
    } else if (serviceType === 'theatres') {
      const growthRate = typeof growthConfig === 'number' 
        ? growthConfig 
        : growthConfig.overall || scenario.growthRates.overall;
      
      projectionsByYear = calculateTheatresProjections(
        specialty,
        growthRate,
        scenario.timeHorizon,
        targetUtilization,
        currentUtilization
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

  // Calculate summary for final year
  const finalYear = scenario.timeHorizon;
  const summary = specialtyProjections.reduce((acc, specialty) => {
    const finalYearData = specialty.projectionsByYear[finalYear];
    const baselineData = specialty.projectionsByYear[0];

    // Calculate total demand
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
    summary,
    specialties: specialtyProjections
  };
};

/**
 * Generate timeline chart data for a scenario
 * @param {Object} projections - Projections from calculateProjections
 * @returns {Array} Data formatted for Recharts timeline
 */
export const generateTimelineData = (projections) => {
  const years = projections.specialties[0].projectionsByYear.map(p => p.yearLabel);
  
  return years.map(yearLabel => {
    const dataPoint = { year: yearLabel };
    
    projections.specialties.forEach(specialty => {
      const yearData = specialty.projectionsByYear.find(p => p.yearLabel === yearLabel);
      
      if (projections.serviceType === 'outpatients') {
        dataPoint[specialty.name] = yearData.demand.total;
      } else {
        dataPoint[specialty.name] = yearData.demand.totalOperations;
      }
    });
    
    return dataPoint;
  });
};

/**
 * Generate comparison data for multiple scenarios
 * @param {Array<Object>} projectionsArray - Array of projection objects
 * @param {number} compareYear - Year to compare (0-5)
 * @returns {Array} Data formatted for comparison charts
 */
export const generateComparisonData = (projectionsArray, compareYear) => {
  if (!projectionsArray.length) return [];

  // Get all specialties from first projection (assuming all have same specialties)
  const specialties = projectionsArray[0].specialties;
  
  return specialties.map(specialty => {
    const dataPoint = { specialty: specialty.name };
    
    projectionsArray.forEach(projections => {
      const specialtyData = projections.specialties.find(s => s.id === specialty.id);
      if (specialtyData) {
        const yearData = specialtyData.projectionsByYear[compareYear];
        
        if (projections.serviceType === 'outpatients') {
          dataPoint[projections.scenarioName] = yearData.demand.total;
        } else {
          dataPoint[projections.scenarioName] = yearData.demand.totalOperations;
        }
      }
    });
    
    return dataPoint;
  });
};

/**
 * Calculate comparison summary metrics
 * @param {Array<Object>} projectionsArray - Array of projection objects
 * @param {number} compareYear - Year to compare
 * @returns {Object} Summary comparison data
 */
export const generateComparisonSummary = (projectionsArray, compareYear) => {
  return projectionsArray.map(projections => {
    const yearData = projections.specialties.map(s => s.projectionsByYear[compareYear]);
    
    const totalDemand = yearData.reduce((sum, year) => {
      if (projections.serviceType === 'outpatients') {
        return sum + year.demand.total;
      } else {
        return sum + year.demand.totalOperations;
      }
    }, 0);

    const totalStaffRequired = yearData.reduce((acc, year) => {
      acc.consultants += year.requiredStaff.consultants;
      if (year.requiredStaff.nonConsultants !== undefined) {
        acc.nonConsultants += year.requiredStaff.nonConsultants;
      }
      return acc;
    }, { consultants: 0, nonConsultants: 0 });

    const totalAdditionalStaff = yearData.reduce((acc, year) => {
      acc.consultants += year.additionalStaff.consultants;
      if (year.additionalStaff.nonConsultants !== undefined) {
        acc.nonConsultants += year.additionalStaff.nonConsultants;
      }
      return acc;
    }, { consultants: 0, nonConsultants: 0 });

    const totalCapacityGap = yearData.reduce((sum, year) => sum + year.capacityGap, 0);

    return {
      scenarioId: projections.scenarioId,
      scenarioName: projections.scenarioName,
      serviceType: projections.serviceType,
      year: compareYear,
      totalDemand,
      totalStaffRequired,
      totalAdditionalStaff,
      totalCapacityGap,
      specialtyBreakdown: projections.specialties.map(specialty => {
        const yearData = specialty.projectionsByYear[compareYear];
        return {
          id: specialty.id,
          name: specialty.name,
          demand: projections.serviceType === 'outpatients' 
            ? yearData.demand.total 
            : yearData.demand.totalOperations,
          requiredStaff: yearData.requiredStaff,
          additionalStaff: yearData.additionalStaff,
          capacityGap: yearData.capacityGap
        };
      })
    };
  });
};

export default {
  calculateProjections,
  generateTimelineData,
  generateComparisonData,
  generateComparisonSummary
};

