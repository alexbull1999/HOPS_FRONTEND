import { api } from './api';

/**
 * Forecasting Service
 * Handles all API calls related to demand forecasting and scenario planning
 */

// ==================== Baseline Data ====================

/**
 * Get baseline demand and staffing data for forecasting
 * @param {Object} params - Query parameters
 * @param {string} params.trustId - Trust ID (required)
 * @param {string} [params.serviceType] - 'outpatients' or 'theatres'
 * @param {string} [params.specialty] - Filter to specific specialty
 * @returns {Promise<Object>} Baseline data with current demand and staffing
 */
export const getBaselineData = async ({ trustId, serviceType, specialty }) => {
  const params = new URLSearchParams();
  params.append('trustId', trustId);
  if (serviceType) params.append('serviceType', serviceType);
  if (specialty) params.append('specialty', specialty);

  const response = await api.get(`/api/forecasting/baseline?${params.toString()}`);
  return response.data;
};

// ==================== Scenarios Management ====================

/**
 * Get all forecasting scenarios for a trust
 * @param {string} trustId - Trust ID
 * @returns {Promise<Array>} Array of scenario objects
 */
export const getScenarios = async (trustId) => {
  const response = await api.get(`/api/forecasting/scenarios?trustId=${trustId}`);
  return response.data.scenarios;
};

/**
 * Get a single scenario by ID
 * @param {string} scenarioId - Scenario ID
 * @returns {Promise<Object>} Scenario object
 */
export const getScenario = async (scenarioId) => {
  const response = await api.get(`/api/forecasting/scenarios/${scenarioId}`);
  return response.data;
};

/**
 * Create a new forecasting scenario
 * @param {Object} scenarioData - Scenario data
 * @param {string} scenarioData.trustId - Trust ID
 * @param {string} scenarioData.name - Scenario name
 * @param {string} scenarioData.description - Scenario description
 * @param {number} scenarioData.timeHorizon - Time horizon in years (1, 2, 3, or 5)
 * @param {string} scenarioData.serviceType - 'outpatients' or 'theatres'
 * @param {Object} scenarioData.growthRates - Growth rate configuration
 * @returns {Promise<Object>} Created scenario object
 */
export const createScenario = async (scenarioData) => {
  const response = await api.post('/api/forecasting/scenarios', scenarioData);
  return response.data;
};

/**
 * Update an existing scenario
 * @param {string} scenarioId - Scenario ID
 * @param {Object} updates - Fields to update
 * @returns {Promise<Object>} Updated scenario object
 */
export const updateScenario = async (scenarioId, updates) => {
  const response = await api.put(`/api/forecasting/scenarios/${scenarioId}`, updates);
  return response.data;
};

/**
 * Delete a scenario
 * @param {string} scenarioId - Scenario ID
 * @returns {Promise<Object>} Success response
 */
export const deleteScenario = async (scenarioId) => {
  const response = await api.delete(`/api/forecasting/scenarios/${scenarioId}`);
  return response.data;
};

/**
 * Duplicate an existing scenario
 * @param {string} scenarioId - Source scenario ID
 * @param {string} name - Name for the duplicated scenario
 * @returns {Promise<Object>} New scenario object
 */
export const duplicateScenario = async (scenarioId, name) => {
  const response = await api.post(`/api/forecasting/scenarios/${scenarioId}/duplicate`, { name });
  return response.data;
};

// ==================== Projections & Analysis ====================

/**
 * Get calculated projections for a scenario
 * Note: In MVP, projections may be calculated client-side instead
 * @param {string} scenarioId - Scenario ID
 * @param {Object} [params] - Optional query parameters
 * @param {string} [params.specialty] - Filter to specific specialty
 * @returns {Promise<Object>} Projection data with year-by-year breakdown
 */
export const getProjections = async (scenarioId, params = {}) => {
  const queryParams = new URLSearchParams();
  if (params.specialty) queryParams.append('specialty', params.specialty);
  
  const queryString = queryParams.toString();
  const url = `/api/forecasting/projections/${scenarioId}${queryString ? '?' + queryString : ''}`;
  
  const response = await api.get(url);
  return response.data;
};

/**
 * Compare multiple scenarios
 * @param {Object} compareData
 * @param {string} compareData.trustId - Trust ID
 * @param {Array<string>} compareData.scenarioIds - Array of scenario IDs to compare
 * @param {number} compareData.compareYear - Year to compare (default: 5)
 * @returns {Promise<Object>} Comparison data
 */
export const compareScenarios = async (compareData) => {
  const response = await api.post('/api/forecasting/compare', compareData);
  return response.data;
};

// ==================== Helper Functions ====================

/**
 * Validate scenario data before submission
 * @param {Object} scenarioData - Scenario data to validate
 * @returns {Object} { valid: boolean, errors: Array<string> }
 */
export const validateScenario = (scenarioData) => {
  const errors = [];

  if (!scenarioData.name || scenarioData.name.trim().length === 0) {
    errors.push('Scenario name is required');
  }

  if (!scenarioData.trustId) {
    errors.push('Trust ID is required');
  }

  if (!scenarioData.serviceType || !['outpatients', 'theatres'].includes(scenarioData.serviceType)) {
    errors.push('Service type must be either "outpatients" or "theatres"');
  }

  if (!scenarioData.timeHorizon || ![1, 2, 3, 5].includes(scenarioData.timeHorizon)) {
    errors.push('Time horizon must be 1, 2, 3, or 5 years');
  }

  if (!scenarioData.growthRates) {
    errors.push('Growth rates are required');
  }

  return {
    valid: errors.length === 0,
    errors
  };
};

export default {
  getBaselineData,
  getScenarios,
  getScenario,
  createScenario,
  updateScenario,
  deleteScenario,
  duplicateScenario,
  getProjections,
  compareScenarios,
  validateScenario
};

