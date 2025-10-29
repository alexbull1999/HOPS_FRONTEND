/**
 * Custom hooks for dashboard data fetching using React Query
 */

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { 
  getTrustData, 
  getSpecialtyData, 
  getConsultantData, 
  getMetricTrend 
} from '../services/dashboard';
import { API_CONFIG } from '../utils/constants';
import { useAuth } from '../context/AuthContext';

/**
 * Hook to fetch trust-level data
 * @param {string} tab - 'outpatients' or 'theatres'
 * @param {string} dateRange - Date range filter
 * @returns {Object} React Query result with data, loading, error states
 */
export const useTrustData = (tab, dateRange) => {
  const { selectedTrustId } = useAuth();
  
  return useQuery({
    queryKey: ['dashboard', 'trust', selectedTrustId, tab, dateRange],
    queryFn: () => getTrustData(selectedTrustId, tab, dateRange),
    staleTime: API_CONFIG.STALE_TIME,
    cacheTime: API_CONFIG.CACHE_TIME,
    retry: API_CONFIG.RETRY_COUNT,
    retryDelay: API_CONFIG.RETRY_DELAY,
    enabled: !!selectedTrustId,
    // Keep previous data while fetching new data (for smooth transitions)
    keepPreviousData: true
  });
};

/**
 * Hook to fetch specialty-level data
 * @param {string} specialtyId - Specialty identifier
 * @param {string} tab - 'outpatients' or 'theatres'
 * @param {string} dateRange - Date range filter
 * @param {boolean} enabled - Whether to enable the query (default: true)
 * @returns {Object} React Query result with data, loading, error states
 */
export const useSpecialtyData = (specialtyId, tab, dateRange, enabled = true) => {
  const { selectedTrustId } = useAuth();
  
  return useQuery({
    queryKey: ['dashboard', 'specialty', selectedTrustId, specialtyId, tab, dateRange],
    queryFn: () => getSpecialtyData(selectedTrustId, specialtyId, tab, dateRange),
    staleTime: API_CONFIG.STALE_TIME,
    cacheTime: API_CONFIG.CACHE_TIME,
    retry: API_CONFIG.RETRY_COUNT,
    retryDelay: API_CONFIG.RETRY_DELAY,
    enabled: enabled && !!specialtyId && !!selectedTrustId,
    keepPreviousData: true
  });
};

/**
 * Hook to fetch consultant-level data
 * @param {string} consultantId - Consultant identifier
 * @param {string} tab - 'outpatients' or 'theatres'
 * @param {string} dateRange - Date range filter
 * @param {boolean} enabled - Whether to enable the query (default: true)
 * @returns {Object} React Query result with data, loading, error states
 */
export const useConsultantData = (consultantId, tab, dateRange, enabled = true) => {
  const { selectedTrustId } = useAuth();
  
  return useQuery({
    queryKey: ['dashboard', 'consultant', selectedTrustId, consultantId, tab, dateRange],
    queryFn: () => getConsultantData(selectedTrustId, consultantId, tab, dateRange),
    staleTime: API_CONFIG.STALE_TIME,
    cacheTime: API_CONFIG.CACHE_TIME,
    retry: API_CONFIG.RETRY_COUNT,
    retryDelay: API_CONFIG.RETRY_DELAY,
    enabled: enabled && !!consultantId && !!selectedTrustId,
    keepPreviousData: true
  });
};

/**
 * Hook to fetch metric trend data
 * @param {string} level - 'trust', 'specialty', or 'consultant'
 * @param {string} id - Entity ID (null for trust)
 * @param {string} metricKey - Metric identifier
 * @param {string} tab - 'outpatients' or 'theatres'
 * @param {string} dateRange - Date range filter
 * @param {boolean} enabled - Whether to enable the query (default: false)
 * @returns {Object} React Query result with trend data
 */
export const useMetricTrend = (level, id, metricKey, tab, dateRange, enabled = false) => {
  const { selectedTrustId } = useAuth();
  
  return useQuery({
    queryKey: ['dashboard', 'trend', selectedTrustId, level, id, metricKey, tab, dateRange],
    queryFn: () => getMetricTrend(selectedTrustId, level, id, metricKey, tab, dateRange),
    staleTime: API_CONFIG.STALE_TIME,
    cacheTime: API_CONFIG.CACHE_TIME,
    retry: API_CONFIG.RETRY_COUNT,
    retryDelay: API_CONFIG.RETRY_DELAY,
    enabled: enabled && !!metricKey && !!selectedTrustId,
    keepPreviousData: false // Don't keep previous data for trends
  });
};

/**
 * Universal dashboard data hook that fetches data based on view level
 * @param {string} level - 'trust', 'specialty', or 'consultant'
 * @param {string} id - Entity ID (null for trust)
 * @param {string} tab - 'outpatients' or 'theatres'
 * @param {string} dateRange - Date range filter
 * @returns {Object} React Query result with appropriate data for the level
 */
export const useDashboardData = (level, id, tab, dateRange) => {
  const trustQuery = useTrustData(tab, dateRange);
  const specialtyQuery = useSpecialtyData(id, tab, dateRange, level === 'specialty');
  const consultantQuery = useConsultantData(id, tab, dateRange, level === 'consultant');

  // Return the appropriate query based on level
  switch (level) {
    case 'trust':
      return trustQuery;
    case 'specialty':
      return specialtyQuery;
    case 'consultant':
      return consultantQuery;
    default:
      return trustQuery;
  }
};

/**
 * Hook to prefetch data for smoother navigation
 * @returns {Object} Prefetch functions
 */
export const usePrefetchDashboard = () => {
  const queryClient = useQueryClient();
  const { selectedTrustId } = useAuth();

  const prefetchTrust = async (tab, dateRange) => {
    if (!selectedTrustId) return;
    
    await queryClient.prefetchQuery({
      queryKey: ['dashboard', 'trust', selectedTrustId, tab, dateRange],
      queryFn: () => getTrustData(selectedTrustId, tab, dateRange),
      staleTime: API_CONFIG.STALE_TIME
    });
  };

  const prefetchSpecialty = async (specialtyId, tab, dateRange) => {
    if (!selectedTrustId) return;
    
    await queryClient.prefetchQuery({
      queryKey: ['dashboard', 'specialty', selectedTrustId, specialtyId, tab, dateRange],
      queryFn: () => getSpecialtyData(selectedTrustId, specialtyId, tab, dateRange),
      staleTime: API_CONFIG.STALE_TIME
    });
  };

  const prefetchConsultant = async (consultantId, tab, dateRange) => {
    if (!selectedTrustId) return;
    
    await queryClient.prefetchQuery({
      queryKey: ['dashboard', 'consultant', selectedTrustId, consultantId, tab, dateRange],
      queryFn: () => getConsultantData(selectedTrustId, consultantId, tab, dateRange),
      staleTime: API_CONFIG.STALE_TIME
    });
  };

  return {
    prefetchTrust,
    prefetchSpecialty,
    prefetchConsultant
  };
};

/**
 * Hook to invalidate and refetch dashboard data
 * Useful when switching trusts or after data updates
 * @returns {Object} Invalidate functions
 */
export const useInvalidateDashboard = () => {
  const queryClient = useQueryClient();
  const { selectedTrustId } = useAuth();

  const invalidateAll = () => {
    queryClient.invalidateQueries(['dashboard']);
  };

  const invalidateTrust = () => {
    if (!selectedTrustId) return;
    queryClient.invalidateQueries(['dashboard', 'trust', selectedTrustId]);
  };

  const invalidateSpecialty = (specialtyId) => {
    if (!selectedTrustId) return;
    queryClient.invalidateQueries(['dashboard', 'specialty', selectedTrustId, specialtyId]);
  };

  const invalidateConsultant = (consultantId) => {
    if (!selectedTrustId) return;
    queryClient.invalidateQueries(['dashboard', 'consultant', selectedTrustId, consultantId]);
  };

  return {
    invalidateAll,
    invalidateTrust,
    invalidateSpecialty,
    invalidateConsultant
  };
};

export default {
  useTrustData,
  useSpecialtyData,
  useConsultantData,
  useMetricTrend,
  useDashboardData,
  usePrefetchDashboard,
  useInvalidateDashboard
};

