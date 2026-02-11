import { api } from './api';
import { logger } from '../utils/logger';

/**
 * Admin API Service
 * Manages memberships and allowed emails for a trust
 */

/**
 * Get all memberships for the current trust
 * Uses JWT token to automatically scope to the user's trust
 * @returns {Promise<Array>} List of trust memberships
 */
export async function getMemberships() {
  try {
    logger.log('Fetching trust memberships...');
    const response = await api.get('/admin/memberships');
    logger.log(`✓ Fetched ${response.data.length} memberships`);
    return response.data;
  } catch (error) {
    logger.errorProd('Failed to fetch memberships', error);
    throw error;
  }
}

/**
 * Update a membership (typically to change role)
 * @param {string} membershipId - The membership ID
 * @param {Object} data - Update data
 * @param {string} data.role - New role ('user' or 'admin')
 * @returns {Promise<Object>} Updated membership
 */
export async function updateMembership(membershipId, data) {
  try {
    logger.log(`Updating membership ${membershipId} - new role: ${data.role}`);
    const response = await api.put(`/admin/memberships/${membershipId}`, data);
    logger.log('✓ Successfully updated membership');
    return response.data;
  } catch (error) {
    logger.errorProd(`Failed to update membership ${membershipId}`, error);
    throw error;
  }
}

/**
 * Revoke a membership (remove user from trust)
 * @param {string} membershipId - The membership ID
 * @returns {Promise<void>}
 */
export async function deleteMembership(membershipId) {
  try {
    logger.log(`Revoking membership: ${membershipId}`);
    await api.delete(`/admin/memberships/${membershipId}`);
    logger.log('✓ Successfully revoked membership');
  } catch (error) {
    logger.errorProd(`Failed to revoke membership ${membershipId}`, error);
    throw error;
  }
}

/**
 * Get all allowed emails (pending invites) for the current trust
 * @returns {Promise<Array>} List of allowed emails
 */
export async function getAllowedEmails() {
  try {
    logger.log('Fetching allowed emails (pending invites)...');
    const response = await api.get('/admin/allowed-emails');
    logger.log(`✓ Fetched ${response.data.length} pending invites`);
    return response.data;
  } catch (error) {
    logger.errorProd('Failed to fetch allowed emails', error);
    throw error;
  }
}

/**
 * Add a new allowed email (invite a user)
 * @param {Object} data - Email data
 * @param {string} data.email - Email address
 * @param {string} data.trust_id - Trust ID
 * @param {string} data.role - User role ('user' or 'admin')
 * @param {string} data.created_by_user_id - ID of admin creating the entry
 * @returns {Promise<Object>} Created allowed email
 */
export async function addAllowedEmail(data) {
  try {
    logger.log(`Inviting user: ${data.email} with role: ${data.role}`);
    const response = await api.post('/admin/allowed-emails', data);
    logger.log('✓ Successfully sent invite');
    return response.data;
  } catch (error) {
    logger.errorProd('Failed to send invite', error);
    throw error;
  }
}

/**
 * Remove an allowed email (cancel invite)
 * @param {string} id - The allowed email ID
 * @returns {Promise<void>}
 */
export async function deleteAllowedEmail(id) {
  try {
    logger.log(`Canceling invite: ${id}`);
    await api.delete(`/admin/allowed-emails/${id}`);
    logger.log('✓ Successfully canceled invite');
  } catch (error) {
    logger.errorProd(`Failed to cancel invite ${id}`, error);
    throw error;
  }
}

/**
 * Get specialty targets for the trust
 * Returns trust defaults and all specialty targets with inheritance
 * @param {string} trustId - The trust ID
 * @returns {Promise<Object>} Trust defaults and specialties with targets
 */
export async function getSpecialtyTargets(trustId) {
  try {
    logger.log(`Fetching specialty targets for trust: ${trustId}`);
    const response = await api.get(`/api/targets/specialties?trustId=${trustId}`);
    logger.log(`✓ Fetched targets for ${response.data.specialties?.length || 0} specialties`);
    return response.data;
  } catch (error) {
    logger.errorProd('Failed to fetch specialty targets', error);
    throw error;
  }
}

/**
 * Update specialty targets
 * @param {string} trustId - The trust ID
 * @param {string} specialtyId - The specialty ID
 * @param {Object} data - Update data
 * @param {Object} data.outpatient_targets - Outpatient targets (partial update)
 * @param {Object} data.theatre_targets - Theatre targets (partial update)
 * @returns {Promise<Object>} Updated specialty with targets
 */
export async function updateSpecialtyTargets(trustId, specialtyId, data) {
  try {
    logger.log(`Updating targets for specialty: ${specialtyId}`);
    const response = await api.put(`/api/targets/specialties/${specialtyId}?trustId=${trustId}`, data);
    logger.log('✓ Successfully updated specialty targets');
    return response.data;
  } catch (error) {
    logger.errorProd(`Failed to update specialty targets for ${specialtyId}`, error);
    throw error;
  }
}

