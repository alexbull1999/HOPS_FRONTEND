/**
 * Projection Calculations Utility
 * Handles client-side calculations for demand forecasting projections
 */

/**
 * Calculate projections for outpatients service type
 * @param {Object} specialty - Specialty baseline data
 * @param {Object} growthRates - Growth rates for this specialty
 * @param {number} timeHorizon - Number of years to project
 * @returns {Array} Year-by-year projections
 */
const calculateOutpatientsProjections = (specialty, growthRates, timeHorizon) => {
  const projections = [];
  const currentYear = new Date().getFullYear();

  // Year 0 is the baseline
  projections.push({
    year: 0,
    yearLabel: currentYear.toString(),
    demand: { ...specialty.demand },
    requiredStaff: { ...specialty.staff },
    additionalStaff: { consultants: 0, nonConsultants: 0 },
    capacityGap: 0,
    utilizationRate: 100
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

    // Calculate required staff based on productivity
    const consultantCapacity = 
      specialty.productivity.consultantClinicsPerYear * 
      specialty.productivity.consultantPatientsPerClinic;
    
    const nonConsultantCapacity = 
      specialty.productivity.nonConsultantClinicsPerYear * 
      specialty.productivity.nonConsultantPatientsPerClinic;

    const consultantDemand = demand.first.consultant + demand.followUp.consultant;
    const nonConsultantDemand = demand.first.nonConsultant + demand.followUp.nonConsultant;

    const requiredStaff = {
      consultants: Math.ceil(consultantDemand / consultantCapacity),
      nonConsultants: Math.ceil(nonConsultantDemand / nonConsultantCapacity)
    };

    const additionalStaff = {
      consultants: Math.max(0, requiredStaff.consultants - specialty.staff.consultants),
      nonConsultants: Math.max(0, requiredStaff.nonConsultants - specialty.staff.nonConsultants)
    };

    // Calculate capacity with current staff
    const currentCapacity = 
      (specialty.staff.consultants * consultantCapacity) +
      (specialty.staff.nonConsultants * nonConsultantCapacity);

    const capacityGap = Math.max(0, demand.total - currentCapacity);
    const utilizationRate = Math.round((demand.total / currentCapacity) * 100);

    projections.push({
      year,
      yearLabel: (currentYear + year).toString(),
      demand,
      requiredStaff,
      additionalStaff,
      capacityGap,
      utilizationRate
    });
  }

  return projections;
};

/**
 * Calculate projections for theatres service type
 * @param {Object} specialty - Specialty baseline data
 * @param {number} growthRate - Growth rate percentage for this specialty
 * @param {number} timeHorizon - Number of years to project
 * @returns {Array} Year-by-year projections
 */
const calculateTheatresProjections = (specialty, growthRate, timeHorizon) => {
  const projections = [];
  const currentYear = new Date().getFullYear();

  // Year 0 is the baseline
  projections.push({
    year: 0,
    yearLabel: currentYear.toString(),
    demand: { totalOperations: specialty.demand.totalOperations },
    requiredStaff: { consultants: specialty.staff.consultants },
    additionalStaff: { consultants: 0 },
    capacityGap: 0,
    utilizationRate: 100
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

    // Calculate required staff based on productivity
    const consultantCapacity = 
      specialty.productivity.consultantSessionsPerYear * 
      specialty.productivity.consultantPatientsPerSession;

    const requiredStaff = {
      consultants: Math.ceil(demand.totalOperations / consultantCapacity)
    };

    const additionalStaff = {
      consultants: Math.max(0, requiredStaff.consultants - specialty.staff.consultants)
    };

    // Calculate capacity with current staff
    const currentCapacity = specialty.staff.consultants * consultantCapacity;
    const capacityGap = Math.max(0, demand.totalOperations - currentCapacity);
    const utilizationRate = Math.round((demand.totalOperations / currentCapacity) * 100);

    projections.push({
      year,
      yearLabel: (currentYear + year).toString(),
      demand,
      requiredStaff,
      additionalStaff,
      capacityGap,
      utilizationRate
    });
  }

  return projections;
};

/**
 * Calculate projections for a scenario
 * @param {Object} baselineData - Baseline data from API
 * @param {Object} scenario - Scenario configuration
 * @returns {Object} Projection data with summary and specialty breakdowns
 */
export const calculateProjections = (baselineData, scenario) => {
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
        scenario.timeHorizon
      );
    } else if (serviceType === 'theatres') {
      const growthRate = typeof growthConfig === 'number' 
        ? growthConfig 
        : growthConfig.overall || scenario.growthRates.overall;
      
      projectionsByYear = calculateTheatresProjections(
        specialty,
        growthRate,
        scenario.timeHorizon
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

