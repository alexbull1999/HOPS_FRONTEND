import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import * as forecastingService from '../services/forecasting';
import { generateTimelineData } from '../utils/projectionCalculations';

/**
 * Hook to fetch baseline forecasting data
 * @param {Object} params
 * @param {string} [params.serviceType] - 'outpatients' or 'theatres'
 * @param {string} [params.specialty] - Filter to specific specialty
 * @returns {Object} Query result with baseline data
 */
export const useBaselineData = ({ serviceType, specialty } = {}) => {
  const { selectedTrustId } = useAuth();

  return useQuery({
    queryKey: ['forecasting', 'baseline', selectedTrustId, serviceType, specialty],
    queryFn: () => forecastingService.getBaselineData({
      trustId: selectedTrustId,
      serviceType,
      specialty
    }),
    enabled: !!selectedTrustId,
    staleTime: 1000 * 60 * 60, // 1 hour - baseline data doesn't change often
    retry: 2
  });
};

/**
 * Hook to fetch all scenarios for the selected trust
 * @returns {Object} Query result with scenarios array
 */
export const useScenarios = () => {
  const { selectedTrustId } = useAuth();

  return useQuery({
    queryKey: ['forecasting', 'scenarios', selectedTrustId],
    queryFn: () => forecastingService.getScenarios(selectedTrustId),
    enabled: !!selectedTrustId,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 2
  });
};

/**
 * Hook to fetch a single scenario by ID
 * @param {string} scenarioId - Scenario ID
 * @returns {Object} Query result with scenario data
 */
export const useScenario = (scenarioId) => {
  return useQuery({
    queryKey: ['forecasting', 'scenario', scenarioId],
    queryFn: () => forecastingService.getScenario(scenarioId),
    enabled: !!scenarioId,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 2
  });
};

/**
 * Hook to create a new scenario
 * @returns {Object} Mutation object with mutate function
 */
export const useCreateScenario = () => {
  const queryClient = useQueryClient();
  const { selectedTrustId } = useAuth();

  return useMutation({
    mutationFn: (scenarioData) => {
      // Validate before sending
      const validation = forecastingService.validateScenario(scenarioData);
      if (!validation.valid) {
        throw new Error(validation.errors.join(', '));
      }
      return forecastingService.createScenario(scenarioData);
    },
    onSuccess: () => {
      // Invalidate scenarios list to refetch
      queryClient.invalidateQueries({ 
        queryKey: ['forecasting', 'scenarios', selectedTrustId] 
      });
    }
  });
};

/**
 * Hook to update an existing scenario
 * @returns {Object} Mutation object with mutate function
 */
export const useUpdateScenario = () => {
  const queryClient = useQueryClient();
  const { selectedTrustId } = useAuth();

  return useMutation({
    mutationFn: ({ scenarioId, updates }) => 
      forecastingService.updateScenario(scenarioId, updates),
    onSuccess: (data, variables) => {
      // Invalidate scenarios list and the specific scenario
      queryClient.invalidateQueries({ 
        queryKey: ['forecasting', 'scenarios', selectedTrustId] 
      });
      queryClient.invalidateQueries({ 
        queryKey: ['forecasting', 'scenario', variables.scenarioId] 
      });
      
      // IMPORTANT: Invalidate projections for this scenario so they refetch with new growth rates
      queryClient.invalidateQueries({ 
        queryKey: ['forecasting', 'projections', variables.scenarioId] 
      });
      
      // Also invalidate any comparisons that include this scenario
      queryClient.invalidateQueries({ 
        queryKey: ['forecasting', 'comparison'] 
      });
    }
  });
};

/**
 * Hook to delete a scenario
 * @returns {Object} Mutation object with mutate function
 */
export const useDeleteScenario = () => {
  const queryClient = useQueryClient();
  const { selectedTrustId } = useAuth();

  return useMutation({
    mutationFn: (scenarioId) => forecastingService.deleteScenario(scenarioId),
    onSuccess: (data, scenarioId) => {
      // Invalidate scenarios list
      queryClient.invalidateQueries({ 
        queryKey: ['forecasting', 'scenarios', selectedTrustId] 
      });
      // Remove the specific scenario and its projections from cache
      queryClient.removeQueries({ 
        queryKey: ['forecasting', 'scenario', scenarioId] 
      });
      queryClient.removeQueries({ 
        queryKey: ['forecasting', 'projections', scenarioId] 
      });
      // Invalidate comparisons in case they included this scenario
      queryClient.invalidateQueries({ 
        queryKey: ['forecasting', 'comparison'] 
      });
    }
  });
};

/**
 * Hook to duplicate a scenario
 * @returns {Object} Mutation object with mutate function
 */
export const useDuplicateScenario = () => {
  const queryClient = useQueryClient();
  const { selectedTrustId } = useAuth();

  return useMutation({
    mutationFn: ({ scenarioId, name }) => 
      forecastingService.duplicateScenario(scenarioId, name),
    onSuccess: () => {
      // Invalidate scenarios list to show the new duplicate
      queryClient.invalidateQueries({ 
        queryKey: ['forecasting', 'scenarios', selectedTrustId] 
      });
    }
  });
};

/**
 * Hook to get projections for a scenario (from backend)
 * @param {string} scenarioId - Scenario ID
 * @param {string} [specialty] - Optional specialty filter
 * @returns {Object} Query result with projections
 */
export const useProjections = (scenarioId, specialty = null) => {
  return useQuery({
    queryKey: ['forecasting', 'projections', scenarioId, specialty],
    queryFn: () => forecastingService.getProjections(scenarioId, { specialty }),
    enabled: !!scenarioId,
    staleTime: 1000 * 60 * 15, // 15 minutes
    retry: 2
  });
};

/**
 * Hook to get timeline chart data for a scenario
 * @param {Object} projections - Projections data
 * @returns {Array} Timeline data formatted for charts
 */
export const useTimelineData = (projections) => {
  return useQuery({
    queryKey: ['forecasting', 'timeline', projections?.scenarioId],
    queryFn: () => {
      if (!projections) {
        throw new Error('Projections are required');
      }
      return generateTimelineData(projections);
    },
    enabled: !!projections,
    staleTime: Infinity, // Timeline data is derived, doesn't need refetching
  });
};

/**
 * Hook to compare multiple scenarios (from backend)
 * @param {Array<string>} scenarioIds - Array of scenario IDs to compare
 * @param {number} compareYear - Year to compare (default: 5)
 * @returns {Object} Query result with comparison data
 */
export const useScenarioComparison = (scenarioIds, compareYear = 5) => {
  const { selectedTrustId } = useAuth();

  return useQuery({
    queryKey: ['forecasting', 'comparison', scenarioIds.join(','), compareYear],
    queryFn: () => {
      if (!scenarioIds.length) {
        throw new Error('At least one scenario is required for comparison');
      }

      return forecastingService.compareScenarios({
        trustId: selectedTrustId,
        scenarioIds,
        compareYear
      });
    },
    enabled: scenarioIds.length > 0 && !!selectedTrustId,
    staleTime: 1000 * 60 * 15, // 15 minutes
    retry: 2
  });
};

/**
 * Combined hook for forecasting page - fetches all necessary data
 * @param {string} serviceType - 'outpatients' or 'theatres'
 * @returns {Object} Combined loading state and data
 */
export const useForecastingData = (serviceType) => {
  const baselineQuery = useBaselineData({ serviceType });
  const scenariosQuery = useScenarios();

  return {
    baseline: baselineQuery.data,
    scenarios: scenariosQuery.data,
    isLoading: baselineQuery.isLoading || scenariosQuery.isLoading,
    isError: baselineQuery.isError || scenariosQuery.isError,
    error: baselineQuery.error || scenariosQuery.error,
    refetch: () => {
      baselineQuery.refetch();
      scenariosQuery.refetch();
    }
  };
};

export default {
  useBaselineData,
  useScenarios,
  useScenario,
  useCreateScenario,
  useUpdateScenario,
  useDeleteScenario,
  useDuplicateScenario,
  useProjections,
  useTimelineData,
  useScenarioComparison,
  useForecastingData
};

