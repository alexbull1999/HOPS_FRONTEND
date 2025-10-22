/**
 * Dashboard API service
 * Handles all API calls for dashboard data
 */

import { api } from './api';
import { logger } from '../utils/logger';

/**
 * Get trust-level dashboard data
 * @param {string} tab - 'outpatients' or 'theatres'
 * @param {string} dateRange - 'current', 'last3months', 'last6months', 'ytd'
 * @returns {Promise<Object>} Trust data with specialties
 */
export const getTrustData = async (tab, dateRange) => {
  try {
    logger.log(`Fetching trust data: tab=${tab}, dateRange=${dateRange}`);
    
    const response = await api.get('/api/dashboard/trust', {
      params: { tab, dateRange }
    });
    
    if (!response.data.success) {
      throw new Error(response.data.error?.message || 'Failed to fetch trust data');
    }
    
    logger.log('Trust data fetched successfully');
    return response.data.data;
  } catch (error) {
    logger.error('Error fetching trust data:', error);
    throw error;
  }
};

/**
 * Get specialty-level dashboard data
 * @param {string} specialtyId - Specialty identifier
 * @param {string} tab - 'outpatients' or 'theatres'
 * @param {string} dateRange - 'current', 'last3months', 'last6months', 'ytd'
 * @returns {Promise<Object>} Specialty data with consultants
 */
export const getSpecialtyData = async (specialtyId, tab, dateRange) => {
  try {
    logger.log(`Fetching specialty data: id=${specialtyId}, tab=${tab}, dateRange=${dateRange}`);
    
    const response = await api.get(`/api/dashboard/specialty/${specialtyId}`, {
      params: { tab, dateRange }
    });
    
    if (!response.data.success) {
      throw new Error(response.data.error?.message || 'Failed to fetch specialty data');
    }
    
    logger.log('Specialty data fetched successfully');
    return response.data.data;
  } catch (error) {
    logger.error('Error fetching specialty data:', error);
    throw error;
  }
};

/**
 * Get consultant-level dashboard data
 * @param {string} consultantId - Consultant identifier
 * @param {string} tab - 'outpatients' or 'theatres'
 * @param {string} dateRange - 'current', 'last3months', 'last6months', 'ytd'
 * @returns {Promise<Object>} Consultant data with metrics and job plan
 */
export const getConsultantData = async (consultantId, tab, dateRange) => {
  try {
    logger.log(`Fetching consultant data: id=${consultantId}, tab=${tab}, dateRange=${dateRange}`);
    
    const response = await api.get(`/api/dashboard/consultant/${consultantId}`, {
      params: { tab, dateRange }
    });
    
    if (!response.data.success) {
      throw new Error(response.data.error?.message || 'Failed to fetch consultant data');
    }
    
    logger.log('Consultant data fetched successfully');
    return response.data.data;
  } catch (error) {
    logger.error('Error fetching consultant data:', error);
    throw error;
  }
};

/**
 * Get metric trend data for charts
 * @param {string} level - 'trust', 'specialty', or 'consultant'
 * @param {string} id - Entity ID (null for trust level)
 * @param {string} metricKey - Metric identifier
 * @param {string} tab - 'outpatients' or 'theatres'
 * @param {string} dateRange - 'current', 'last3months', 'last6months', 'ytd'
 * @returns {Promise<Object>} Trend data with time series
 */
export const getMetricTrend = async (level, id, metricKey, tab, dateRange) => {
  try {
    logger.log(`Fetching metric trend: level=${level}, id=${id}, metric=${metricKey}, tab=${tab}, dateRange=${dateRange}`);
    
    const params = { level, metric: metricKey, tab, dateRange };
    if (id) {
      params.id = id;
    }
    
    const response = await api.get('/api/dashboard/trend', { params });
    
    if (!response.data.success) {
      throw new Error(response.data.error?.message || 'Failed to fetch trend data');
    }
    
    logger.log('Metric trend data fetched successfully');
    return response.data.data;
  } catch (error) {
    logger.error('Error fetching metric trend:', error);
    throw error;
  }
};

/**
 * Get dashboard data based on view level (convenience function)
 * @param {string} level - 'trust', 'specialty', or 'consultant'
 * @param {string} id - Entity ID (null for trust level)
 * @param {string} tab - 'outpatients' or 'theatres'
 * @param {string} dateRange - Date range
 * @returns {Promise<Object>} Dashboard data for the specified level
 */
export const getDashboardData = async (level, id, tab, dateRange) => {
  switch (level) {
    case 'trust':
      return getTrustData(tab, dateRange);
    case 'specialty':
      return getSpecialtyData(id, tab, dateRange);
    case 'consultant':
      return getConsultantData(id, tab, dateRange);
    default:
      throw new Error(`Invalid view level: ${level}`);
  }
};

/**
 * Prefetch data for smoother navigation
 * @param {string} level - View level to prefetch
 * @param {string} id - Entity ID
 * @param {string} tab - Tab
 * @param {string} dateRange - Date range
 */
export const prefetchDashboardData = async (level, id, tab, dateRange) => {
  try {
    // Fire request but don't wait for it
    getDashboardData(level, id, tab, dateRange).catch(() => {
      // Silently fail prefetch
      logger.log('Prefetch failed, but that\'s okay');
    });
  } catch (error) {
    // Silently fail prefetch
    logger.log('Prefetch error:', error);
  }
};

export default {
  getTrustData,
  getSpecialtyData,
  getConsultantData,
  getMetricTrend,
  getDashboardData,
  prefetchDashboardData
};

