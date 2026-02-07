// API hooks for specialty targets management
// These will be used once the backend API is implemented

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from './api';

/**
 * Fetch all specialties with their target values for the selected trust
 * 
 * @returns {Object} Query object with specialties data
 */
export const useSpecialtyTargets = () => {
  return useQuery({
    queryKey: ['specialtyTargets'],
    queryFn: async () => {
      const response = await api.get('/api/targets/specialties');
      
      // Transform backend response to match frontend format
      return response.data.specialties.map(specialty => ({
        id: specialty.specialty_id,
        name: specialty.specialty_name,
        consultantCount: specialty.consultant_count,
        outpatientTargets: specialty.outpatient_targets ? {
          patientsPerClinic: specialty.outpatient_targets.patients_per_clinic,
          firstFollowRatio: specialty.outpatient_targets.first_follow_ratio,
          dnaRate: specialty.outpatient_targets.dna_rate,
          hicRate: specialty.outpatient_targets.hic_rate,
          picRate: specialty.outpatient_targets.pic_rate
        } : null,
        theatreTargets: specialty.theatre_targets ? {
          patientsPerSession: specialty.theatre_targets.patients_per_session,
          touchtimeUtil: specialty.theatre_targets.touchtime_util,
          cancellationRate: specialty.theatre_targets.cancellation_rate,
          lateStart: specialty.theatre_targets.late_start,
          earlyFinish: specialty.theatre_targets.early_finish
        } : null
      }));
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Update target values for a specific specialty
 * 
 * @returns {Object} Mutation object for updating targets
 */
export const useUpdateSpecialtyTargets = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ specialtyId, data }) => {
      // Transform frontend data to backend format
      const payload = {
        outpatient_targets: data.outpatientTargets ? {
          patients_per_clinic: data.outpatientTargets.patientsPerClinic,
          first_follow_ratio: data.outpatientTargets.firstFollowRatio,
          dna_rate: data.outpatientTargets.dnaRate,
          hic_rate: data.outpatientTargets.hicRate,
          pic_rate: data.outpatientTargets.picRate
        } : null,
        theatre_targets: data.theatreTargets ? {
          patients_per_session: data.theatreTargets.patientsPerSession,
          touchtime_util: data.theatreTargets.touchtimeUtil,
          cancellation_rate: data.theatreTargets.cancellationRate,
          late_start: data.theatreTargets.lateStart,
          early_finish: data.theatreTargets.earlyFinish
        } : null
      };

      const response = await api.put(`/api/targets/specialties/${specialtyId}`, payload);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate queries to refetch data
      queryClient.invalidateQueries({ queryKey: ['specialtyTargets'] });
      
      // IMPORTANT: Also invalidate dashboard data since the backend will now
      // include the updated targets in the dashboard API responses.
      // The dashboard components already consume the 'target' field from the API,
      // so no code changes are needed - just refetch the data.
      queryClient.invalidateQueries({ queryKey: ['trustData'] });
      queryClient.invalidateQueries({ queryKey: ['specialtyData'] });
      queryClient.invalidateQueries({ queryKey: ['consultantData'] });
    }
  });
};

/**
 * INSTRUCTIONS FOR INTEGRATION:
 * 
 * Once the backend API is ready:
 * 
 * 1. Export these hooks from /src/hooks/useAdminData.js:
 *    - Add to existing exports: export { useSpecialtyTargets, useUpdateSpecialtyTargets } from './useTargets';
 * 
 * 2. Update /src/pages/AdminCenter.jsx:
 *    - Replace the import line:
 *      import { useMemberships, useAllowedEmails, ... } from '../hooks/useAdminData';
 *      WITH:
 *      import { useMemberships, useAllowedEmails, ..., useSpecialtyTargets, useUpdateSpecialtyTargets } from '../hooks/useAdminData';
 * 
 *    - Replace mockSpecialties (around line 100) with:
 *      const { data: specialties, isLoading: loadingTargets, isError: errorTargets } = useSpecialtyTargets();
 *      const updateTargetsMutation = useUpdateSpecialtyTargets();
 * 
 *    - Update the isLoading check to include: isLoading || loadingTargets
 * 
 *    - Update handleSaveTargets function (around line 210):
 *      const handleSaveTargets = async (data) => {
 *        try {
 *          await updateTargetsMutation.mutateAsync({
 *            specialtyId: editingSpecialty.id,
 *            data
 *          });
 *          setEditingSpecialty(null);
 *          setSuccessMessage(`Successfully updated targets for ${editingSpecialty.name}`);
 *          setTimeout(() => setSuccessMessage(''), 5000);
 *        } catch (error) {
 *          const message = error.response?.data?.detail || 'Failed to update targets';
 *          setErrorMessage(message);
 *          setTimeout(() => setErrorMessage(''), 5000);
 *        }
 *      };
 * 
 *    - Update SpecialtyTargetsTable component call (around line 480):
 *      <SpecialtyTargetsTable
 *        specialties={specialties || []}
 *        onEdit={setEditingSpecialty}
 *        isLoading={loadingTargets}
 *      />
 * 
 *    - Update EditTargetsModal component call (around line 275):
 *      {editingSpecialty && (
 *        <EditTargetsModal
 *          specialty={editingSpecialty}
 *          onClose={() => setEditingSpecialty(null)}
 *          onSave={handleSaveTargets}
 *          isLoading={updateTargetsMutation.isPending}
 *        />
 *      )}
 */
