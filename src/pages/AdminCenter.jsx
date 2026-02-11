import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, UserPlus, AlertCircle, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMemberships, useAllowedEmails, useAddAllowedEmail, useUpdateMembership, useDeleteMembership, useDeleteAllowedEmail, useSpecialtyTargets, useUpdateSpecialtyTargets } from '../hooks/useAdminData';
import { formatUserForDisplay, filterUsers, isUserAdmin } from '../utils/adminHelpers';
import { formatSpecialtyForDisplay, convertToApiFormat } from '../utils/targetHelpers';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import UserTable from '../components/admin/UserTable';
import InviteTable from '../components/admin/InviteTable';
import SpecialtyTargetsTable from '../components/admin/SpecialtyTargetsTable';
import UserSearchBar from '../components/admin/UserSearchBar';
import AddUserModal from '../components/admin/AddUserModal';
import EditUserModal from '../components/admin/EditUserModal';
import EditTargetsModal from '../components/admin/EditTargetsModal';
import DeleteUserConfirmation from '../components/admin/DeleteUserConfirmation';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';

export default function AdminCenter() {
  const { user, selectedTrustId, selectedTrust } = useAuth();
  const navigate = useNavigate();

  // State
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editingSpecialty, setEditingSpecialty] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [activeTab, setActiveTab] = useState('members'); // 'members', 'invites', or 'targets'

  // Fetch data
  const { data: memberships, isLoading: loadingMembers, isError: errorMembers, error: errorMembersMsg } = useMemberships();
  const { data: allowedEmails, isLoading: loadingInvites } = useAllowedEmails();
  const { data: targetsData, isLoading: loadingTargets, isError: errorTargets } = useSpecialtyTargets();

  // Mutations
  const addMutation = useAddAllowedEmail();
  const updateMutation = useUpdateMembership();
  const deleteMutation = useDeleteMembership();
  const deleteInviteMutation = useDeleteAllowedEmail();
  const updateTargetsMutation = useUpdateSpecialtyTargets();

  const isLoading = loadingMembers || loadingInvites;
  const isError = errorMembers;
  const isLoadingTargets = loadingTargets;
  const isErrorTargets = errorTargets;

  // Check if user is admin
  const isAdmin = isUserAdmin(user, selectedTrustId);

  // Format memberships for display - MUST be before early returns
  const formattedMembers = useMemo(() => {
    if (!memberships) return [];
    return memberships.map(membership => ({
      id: membership.membership_id,
      email: membership.user_email,
      firstName: membership.user_given_name || 'Unknown',
      lastName: membership.user_family_name || 'User',
      role: membership.role,
      isAdmin: membership.role === 'admin',
      createdAt: membership.joined_at,
      isMembership: true // Flag to distinguish from invites
    }));
  }, [memberships]);

  // Format invites for display - MUST be before early returns
  const formattedInvites = useMemo(() => {
    if (!allowedEmails) return [];
    return allowedEmails.map(formatUserForDisplay).map(invite => ({
      ...invite,
      isMembership: false
    }));
  }, [allowedEmails]);

  // Filter members based on search - MUST be before early returns
  const filteredMembers = useMemo(() => {
    return filterUsers(formattedMembers, searchQuery);
  }, [formattedMembers, searchQuery]);

  // Filter invites based on search - MUST be before early returns
  const filteredInvites = useMemo(() => {
    return filterUsers(formattedInvites, searchQuery);
  }, [formattedInvites, searchQuery]);

  // Format specialty data with effective targets (merged with trust defaults)
  const formattedSpecialties = useMemo(() => {
    if (!targetsData || !targetsData.specialties) return [];
    
    return targetsData.specialties.map(specialty => 
      formatSpecialtyForDisplay(specialty, targetsData.trust_default)
    );
  }, [targetsData]);

  // Redirect if not admin
  if (!isLoading && !isAdmin) {
    return (
      <main className="min-h-screen bg-gray-50">
        <DashboardHeader />
        <div className="max-w-7xl mx-auto px-6 py-10">
          <ErrorMessage
            title="Access Denied"
            message="You do not have permission to access the Admin Center. Only trust administrators can manage users."
          />
          <button
            onClick={() => navigate('/dashboard')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Return to Dashboard
          </button>
        </div>
      </main>
    );
  }

  // Handlers
  const handleAddUser = async (data) => {
    try {
      await addMutation.mutateAsync({
        email: data.email,
        trust_id: selectedTrustId,
        role: data.role,
        created_by_user_id: user.id
      });
      setShowAddModal(false);
      setSuccessMessage(`Successfully invited ${data.email}`);
      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (error) {
      const message = error.response?.data?.detail || 'Failed to invite user. They may already have access or an invite.';
      setErrorMessage(message);
      setTimeout(() => setErrorMessage(''), 5000);
    }
  };

  const handleEditUser = async (data) => {
    try {
      if (editingUser.isMembership) {
        // Update membership
        await updateMutation.mutateAsync({
          membershipId: editingUser.id,
          data: { role: data.role }
        });
      }
      setEditingUser(null);
      setSuccessMessage(`Successfully updated ${editingUser.email}`);
      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (error) {
      const message = error.response?.data?.detail || 'Failed to update user role';
      setErrorMessage(message);
      setTimeout(() => setErrorMessage(''), 5000);
    }
  };

  const handleDeleteUser = async () => {
    try {
      if (deletingUser.isMembership) {
        // Revoke membership
        await deleteMutation.mutateAsync(deletingUser.id);
        setSuccessMessage(`Successfully revoked access for ${deletingUser.email}`);
      } else {
        // Cancel invite
        await deleteInviteMutation.mutateAsync(deletingUser.id);
        setSuccessMessage(`Successfully canceled invite for ${deletingUser.email}`);
      }
      setDeletingUser(null);
      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (error) {
      const message = error.response?.data?.detail || 'Failed to remove user access';
      setErrorMessage(message);
      setTimeout(() => setErrorMessage(''), 5000);
    }
  };

  const handleSaveTargets = async (data) => {
    try {
      // Convert form data to API format
      const apiData = convertToApiFormat(data);
      
      // Call API to update targets
      await updateTargetsMutation.mutateAsync({
        specialtyId: editingSpecialty.id,
        data: apiData
      });
      
      setEditingSpecialty(null);
      setSuccessMessage(`Successfully updated targets for ${editingSpecialty.name}`);
      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (error) {
      const message = error.response?.data?.detail || 'Failed to update targets';
      setErrorMessage(message);
      setTimeout(() => setErrorMessage(''), 5000);
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <main className="min-h-screen bg-gray-50">
        <DashboardHeader />
        <div className="flex items-center justify-center py-20">
          <LoadingSpinner size="large" />
        </div>
      </main>
    );
  }

  // Error state
  if (isError) {
    return (
      <main className="min-h-screen bg-gray-50">
        <DashboardHeader />
        <div className="max-w-7xl mx-auto px-6 py-10">
          <ErrorMessage
            title="Failed to load users"
            message={errorMembersMsg?.message || 'Unable to load user list'}
          />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Modals */}
      {showAddModal && (
        <AddUserModal
          onClose={() => setShowAddModal(false)}
          onAdd={handleAddUser}
          isLoading={addMutation.isPending}
        />
      )}

      {editingUser && (
        <EditUserModal
          user={editingUser}
          onClose={() => setEditingUser(null)}
          onSave={handleEditUser}
          isLoading={updateMutation.isPending}
        />
      )}

      {deletingUser && (
        <DeleteUserConfirmation
          user={deletingUser}
          onClose={() => setDeletingUser(null)}
          onConfirm={handleDeleteUser}
          isLoading={deleteMutation.isPending}
        />
      )}

      {editingSpecialty && (
        <EditTargetsModal
          specialty={editingSpecialty}
          trustDefaults={targetsData?.trust_default}
          onClose={() => setEditingSpecialty(null)}
          onSave={handleSaveTargets}
          isLoading={updateTargetsMutation.isPending}
        />
      )}

      {/* Header */}
      <DashboardHeader />

      {/* Admin Center Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                <Shield className="text-white" size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Admin Center</h1>
                <p className="text-sm text-gray-600">
                  Manage user access for {selectedTrust?.trust_name || 'your trust'}
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              <UserPlus size={18} />
              Add User
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Success/Error Messages */}
        {successMessage && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
            <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mt-0.5">
              ✓
            </div>
            <p className="text-sm text-green-800">{successMessage}</p>
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
            <p className="text-sm text-red-800">{errorMessage}</p>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {formattedMembers.length}
            </div>
            <div className="text-sm text-gray-600">Active Members</div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="text-3xl font-bold text-blue-600 mb-1">
              {formattedMembers.filter(u => u.isAdmin).length}
            </div>
            <div className="text-sm text-gray-600">Administrators</div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {formattedMembers.filter(u => !u.isAdmin).length}
            </div>
            <div className="text-sm text-gray-600">Regular Users</div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="text-3xl font-bold text-yellow-600 mb-1">
              {formattedInvites.length}
            </div>
            <div className="text-sm text-gray-600">Pending Invites</div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-6 border-b border-gray-200">
          <button
            onClick={() => {
              setActiveTab('members');
              setSearchQuery('');
            }}
            className={`px-4 py-2 font-medium text-sm transition-colors border-b-2 ${
              activeTab === 'members'
                ? 'text-blue-600 border-blue-600'
                : 'text-gray-600 border-transparent hover:text-gray-900'
            }`}
          >
            Members ({formattedMembers.length})
          </button>
          <button
            onClick={() => {
              setActiveTab('invites');
              setSearchQuery('');
            }}
            className={`px-4 py-2 font-medium text-sm transition-colors border-b-2 ${
              activeTab === 'invites'
                ? 'text-blue-600 border-blue-600'
                : 'text-gray-600 border-transparent hover:text-gray-900'
            }`}
          >
            Pending Invites ({formattedInvites.length})
          </button>
          <button
            onClick={() => {
              setActiveTab('targets');
              setSearchQuery('');
            }}
            className={`px-4 py-2 font-medium text-sm transition-colors border-b-2 ${
              activeTab === 'targets'
                ? 'text-blue-600 border-blue-600'
                : 'text-gray-600 border-transparent hover:text-gray-900'
            }`}
          >
            Specialty Targets
          </button>
        </div>

        {/* Search Bar - Only show for members and invites tabs */}
        {activeTab !== 'targets' && (
          <div className="mb-6">
            <UserSearchBar
              onSearch={setSearchQuery}
              placeholder="Search by name or email..."
            />
          </div>
        )}

        {/* Content based on active tab */}
        {activeTab === 'members' ? (
          <>
            {filteredMembers.length === 0 && searchQuery ? (
              <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                <p className="text-gray-600">No members found matching "{searchQuery}"</p>
                <button
                  onClick={() => setSearchQuery('')}
                  className="mt-4 text-blue-600 hover:text-blue-700 font-medium text-sm"
                >
                  Clear search
                </button>
              </div>
            ) : filteredMembers.length === 0 ? (
              <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                <Shield className="mx-auto h-12 w-12 text-gray-400 mb-3" />
                <p className="text-gray-600 mb-2">No members yet</p>
                <p className="text-sm text-gray-500">Invite users to get started</p>
              </div>
            ) : (
              <UserTable
                users={filteredMembers}
                onEdit={setEditingUser}
                onDelete={setDeletingUser}
                currentUserEmail={user?.email}
              />
            )}
          </>
        ) : activeTab === 'invites' ? (
          <>
            {filteredInvites.length === 0 && searchQuery ? (
              <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                <p className="text-gray-600">No pending invites found matching "{searchQuery}"</p>
                <button
                  onClick={() => setSearchQuery('')}
                  className="mt-4 text-blue-600 hover:text-blue-700 font-medium text-sm"
                >
                  Clear search
                </button>
              </div>
            ) : filteredInvites.length === 0 ? (
              <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                <Mail className="mx-auto h-12 w-12 text-gray-400 mb-3" />
                <p className="text-gray-600 mb-2">No pending invites</p>
                <p className="text-sm text-gray-500">All invited users have accepted</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-sm text-yellow-800">
                    <strong>Pending Invites:</strong> These users have been invited but haven't logged in yet. 
                    Once they log in, they'll appear in the Members tab.
                  </p>
                </div>
                <InviteTable
                  invites={filteredInvites}
                  onDelete={setDeletingUser}
                />
              </div>
            )}
          </>
        ) : activeTab === 'targets' ? (
          <>
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>Specialty Targets:</strong> Set target values for key performance metrics per specialty. 
                  These targets will be used to evaluate performance on the dashboard.
                </p>
              </div>
              
              {isErrorTargets && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                  <p className="text-sm text-red-800">
                    Failed to load specialty targets. Please try refreshing the page.
                  </p>
                </div>
              )}
              
              <SpecialtyTargetsTable
                specialties={formattedSpecialties}
                onEdit={setEditingSpecialty}
                isLoading={isLoadingTargets}
              />
            </div>
          </>
        ) : null}

        {/* Info Box */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
            <div className="text-sm text-blue-900">
              <p className="font-semibold mb-2">
                {activeTab === 'targets' ? 'Target Management Guidelines' : 'User Management Guidelines'}
              </p>
              {activeTab === 'targets' ? (
                <ul className="space-y-1 text-blue-800">
                  <li>• Set target values for each specialty to track performance</li>
                  <li>• Targets are used to calculate variance indicators on the dashboard</li>
                  <li>• First:Follow-up Ratio should be entered as a decimal (e.g., 0.33 for 33:67)</li>
                  <li>• Touchtime Utilization should be entered as a percentage</li>
                  <li>• Leave fields blank to remove targets</li>
                </ul>
              ) : (
                <ul className="space-y-1 text-blue-800">
                  <li>• <strong>Members:</strong> Active users who have logged in and have access</li>
                  <li>• <strong>Invites:</strong> Users who have been invited but haven't logged in yet</li>
                  <li>• Admins can manage users and have full access to all trust data</li>
                  <li>• Regular users can view dashboards and upload data</li>
                  <li>• You cannot remove your own membership</li>
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

