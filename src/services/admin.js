import { api } from './api';
import { logger } from '../utils/logger';

/**
 * Admin API Service
 * Manages allowed emails and user permissions for a trust
 */

/**
 * Get all allowed emails for the current trust
 * @returns {Promise<Array>} List of allowed emails
 */
export async function getAllowedEmails() {
  try {
    logger.log('Fetching allowed emails...');
    const response = await api.get('/api/admin/allowed-emails');
    logger.log(`✓ Fetched ${response.data.length} allowed emails`);
    return response.data;
  } catch (error) {
    logger.errorProd('Failed to fetch allowed emails', error);
    throw error;
  }
}

/**
 * Get a specific allowed email by ID
 * @param {string} id - The allowed email ID
 * @returns {Promise<Object>} Allowed email details
 */
export async function getAllowedEmailById(id) {
  try {
    logger.log(`Fetching allowed email: ${id}`);
    const response = await api.get(`/api/admin/allowed-emails/${id}`);
    logger.log('✓ Fetched allowed email details');
    return response.data;
  } catch (error) {
    logger.errorProd(`Failed to fetch allowed email ${id}`, error);
    throw error;
  }
}

/**
 * Add a new allowed email
 * @param {Object} data - Email data
 * @param {string} data.email - Email address
 * @param {string} data.trust_id - Trust ID
 * @param {string} data.role - User role ('user' or 'admin')
 * @param {string} data.created_by_user_id - ID of admin creating the entry
 * @returns {Promise<Object>} Created allowed email
 */
export async function addAllowedEmail(data) {
  try {
    logger.log(`Adding allowed email: ${data.email} with role: ${data.role}`);
    const response = await api.post('/api/admin/allowed-emails', data);
    logger.log('✓ Successfully added allowed email');
    return response.data;
  } catch (error) {
    logger.errorProd('Failed to add allowed email', error);
    throw error;
  }
}

/**
 * Update an allowed email (typically to change role)
 * @param {string} id - The allowed email ID
 * @param {Object} data - Update data
 * @param {string} data.role - New role ('user' or 'admin')
 * @returns {Promise<Object>} Updated allowed email
 */
export async function updateAllowedEmail(id, data) {
  try {
    logger.log(`Updating allowed email ${id} - new role: ${data.role}`);
    const response = await api.put(`/api/admin/allowed-emails/${id}`, data);
    logger.log('✓ Successfully updated allowed email');
    return response.data;
  } catch (error) {
    logger.errorProd(`Failed to update allowed email ${id}`, error);
    throw error;
  }
}

/**
 * Remove an allowed email (revoke access)
 * @param {string} id - The allowed email ID
 * @returns {Promise<void>}
 */
export async function deleteAllowedEmail(id) {
  try {
    logger.log(`Deleting allowed email: ${id}`);
    await api.delete(`/api/admin/allowed-emails/${id}`);
    logger.log('✓ Successfully removed allowed email');
  } catch (error) {
    logger.errorProd(`Failed to delete allowed email ${id}`, error);
    throw error;
  }
}

