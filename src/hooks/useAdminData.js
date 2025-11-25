import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  getAllowedEmails, 
  getAllowedEmailById, 
  addAllowedEmail, 
  updateAllowedEmail, 
  deleteAllowedEmail 
} from '../services/admin';
import { logger } from '../utils/logger';

/**
 * Hook to fetch all allowed emails for the current trust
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
 * Hook to fetch a specific allowed email by ID
 * @param {string} id - The allowed email ID
 * @returns {Object} Query result with allowed email details
 */
export function useAllowedEmail(id) {
  return useQuery({
    queryKey: ['allowedEmail', id],
    queryFn: () => getAllowedEmailById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    onError: (error) => {
      logger.errorProd(`Error fetching allowed email ${id}`, error);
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
    onSuccess: (data) => {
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
 * Hook to update an allowed email (change role)
 * @returns {Object} Mutation object
 */
export function useUpdateAllowedEmail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => updateAllowedEmail(id, data),
    onSuccess: (data, variables) => {
      logger.log('✓ Allowed email updated successfully');
      // Invalidate specific email and list
      queryClient.invalidateQueries({ queryKey: ['allowedEmail', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['allowedEmails'] });
    },
    onError: (error) => {
      logger.errorProd('Failed to update allowed email', error);
    }
  });
}

/**
 * Hook to delete an allowed email (revoke access)
 * @returns {Object} Mutation object
 */
export function useDeleteAllowedEmail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAllowedEmail,
    onSuccess: (data, id) => {
      logger.log('✓ Allowed email removed successfully');
      // Invalidate queries
      queryClient.invalidateQueries({ queryKey: ['allowedEmail', id] });
      queryClient.invalidateQueries({ queryKey: ['allowedEmails'] });
    },
    onError: (error) => {
      logger.errorProd('Failed to remove allowed email', error);
    }
  });
}

