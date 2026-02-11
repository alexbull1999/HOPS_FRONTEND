import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  getMemberships,
  updateMembership,
  deleteMembership,
  getAllowedEmails, 
  addAllowedEmail, 
  deleteAllowedEmail,
  getSpecialtyTargets,
  updateSpecialtyTargets
} from '../services/admin';
import { logger } from '../utils/logger';
import { useAuth } from '../context/AuthContext';

/**
 * Hook to fetch all memberships for the current trust
 * @returns {Object} Query result with memberships data
 */
export function useMemberships() {
  return useQuery({
    queryKey: ['memberships'],
    queryFn: getMemberships,
    staleTime: 2 * 60 * 1000, // 2 minutes (shorter since this is active user data)
    retry: 2,
    onError: (error) => {
      logger.errorProd('Error fetching memberships', error);
    }
  });
}

/**
 * Hook to fetch all allowed emails (pending invites) for the current trust
 * @returns {Object} Query result with allowed emails data
 */
export function useAllowedEmails() {
  return useQuery({
    queryKey: ['allowedEmails'],
    queryFn: getAllowedEmails,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
    onError: (error) => {
      logger.errorProd('Error fetching allowed emails', error);
    }
  });
}

/**
 * Hook to add a new allowed email
 * @returns {Object} Mutation object
 */
export function useAddAllowedEmail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addAllowedEmail,
    onSuccess: () => {
      logger.log('✓ Allowed email added successfully');
      // Invalidate and refetch allowed emails
      queryClient.invalidateQueries({ queryKey: ['allowedEmails'] });
    },
    onError: (error) => {
      logger.errorProd('Failed to add allowed email', error);
    }
  });
}

/**
 * Hook to update a membership (change role)
 * @returns {Object} Mutation object
 */
export function useUpdateMembership() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ membershipId, data }) => updateMembership(membershipId, data),
    onSuccess: () => {
      logger.log('✓ Membership updated successfully');
      // Invalidate memberships list
      queryClient.invalidateQueries({ queryKey: ['memberships'] });
    },
    onError: (error) => {
      logger.errorProd('Failed to update membership', error);
    }
  });
}

/**
 * Hook to delete a membership (revoke access)
 * @returns {Object} Mutation object
 */
export function useDeleteMembership() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteMembership,
    onSuccess: () => {
      logger.log('✓ Membership revoked successfully');
      // Invalidate queries
      queryClient.invalidateQueries({ queryKey: ['memberships'] });
    },
    onError: (error) => {
      logger.errorProd('Failed to revoke membership', error);
    }
  });
}

/**
 * Hook to delete an allowed email (cancel invite)
 * @returns {Object} Mutation object
 */
export function useDeleteAllowedEmail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAllowedEmail,
    onSuccess: () => {
      logger.log('✓ Invite canceled successfully');
      // Invalidate queries
      queryClient.invalidateQueries({ queryKey: ['allowedEmails'] });
    },
    onError: (error) => {
      logger.errorProd('Failed to cancel invite', error);
    }
  });
}

/**
 * Hook to fetch specialty targets for the current trust
 * @returns {Object} Query result with targets data
 */
export function useSpecialtyTargets() {
  const { selectedTrustId } = useAuth();

  return useQuery({
    queryKey: ['specialtyTargets', selectedTrustId],
    queryFn: () => getSpecialtyTargets(selectedTrustId),
    enabled: !!selectedTrustId, // Only fetch if trust is selected
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
    onError: (error) => {
      logger.errorProd('Error fetching specialty targets', error);
    }
  });
}

/**
 * Hook to update specialty targets
 * @returns {Object} Mutation object
 */
export function useUpdateSpecialtyTargets() {
  const queryClient = useQueryClient();
  const { selectedTrustId } = useAuth();

  return useMutation({
    mutationFn: ({ specialtyId, data }) => updateSpecialtyTargets(selectedTrustId, specialtyId, data),
    onSuccess: () => {
      logger.log('✓ Specialty targets updated successfully');
      // Invalidate specialty targets to refetch
      queryClient.invalidateQueries({ queryKey: ['specialtyTargets', selectedTrustId] });
    },
    onError: (error) => {
      logger.errorProd('Failed to update specialty targets', error);
    }
  });
}

