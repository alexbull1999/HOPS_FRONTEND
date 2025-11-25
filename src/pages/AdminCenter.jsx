import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, UserPlus, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAllowedEmails, useAddAllowedEmail, useUpdateAllowedEmail, useDeleteAllowedEmail } from '../hooks/useAdminData';
import { formatUserForDisplay, filterUsers, isUserAdmin } from '../utils/adminHelpers';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import UserTable from '../components/admin/UserTable';
import UserSearchBar from '../components/admin/UserSearchBar';
import AddUserModal from '../components/admin/AddUserModal';
import EditUserModal from '../components/admin/EditUserModal';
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
  const [deletingUser, setDeletingUser] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Fetch data
  const { data: allowedEmails, isLoading, isError, error } = useAllowedEmails();

  // Mutations
  const addMutation = useAddAllowedEmail();
  const updateMutation = useUpdateAllowedEmail();
  const deleteMutation = useDeleteAllowedEmail();

  // Check if user is admin
  const isAdmin = isUserAdmin(user, selectedTrustId);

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

  // Format users for display
  const formattedUsers = useMemo(() => {
    if (!allowedEmails) return [];
    return allowedEmails.map(formatUserForDisplay);
  }, [allowedEmails]);

  // Filter users based on search
  const filteredUsersList = useMemo(() => {
    return filterUsers(formattedUsers, searchQuery);
  }, [formattedUsers, searchQuery]);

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
      setSuccessMessage(`Successfully added ${data.email}`);
      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (error) {
      const message = error.response?.data?.detail || 'Failed to add user. They may already have access.';
      setErrorMessage(message);
      setTimeout(() => setErrorMessage(''), 5000);
    }
  };

  const handleEditUser = async (data) => {
    try {
      await updateMutation.mutateAsync({
        id: editingUser.id,
        data: { role: data.role }
      });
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
      await deleteMutation.mutateAsync(deletingUser.id);
      setDeletingUser(null);
      setSuccessMessage(`Successfully removed access for ${deletingUser.email}`);
      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (error) {
      const message = error.response?.data?.detail || 'Failed to remove user access';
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
            message={error?.message || 'Unable to load user list'}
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {formattedUsers.length}
            </div>
            <div className="text-sm text-gray-600">Total Users</div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="text-3xl font-bold text-blue-600 mb-1">
              {formattedUsers.filter(u => u.isAdmin).length}
            </div>
            <div className="text-sm text-gray-600">Administrators</div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {formattedUsers.filter(u => !u.isAdmin).length}
            </div>
            <div className="text-sm text-gray-600">Regular Users</div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <UserSearchBar
            onSearch={setSearchQuery}
            placeholder="Search by name or email..."
          />
        </div>

        {/* User Table */}
        {filteredUsersList.length === 0 && searchQuery ? (
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <p className="text-gray-600">No users found matching "{searchQuery}"</p>
            <button
              onClick={() => setSearchQuery('')}
              className="mt-4 text-blue-600 hover:text-blue-700 font-medium text-sm"
            >
              Clear search
            </button>
          </div>
        ) : (
          <UserTable
            users={filteredUsersList}
            onEdit={setEditingUser}
            onDelete={setDeletingUser}
            currentUserEmail={user?.email}
          />
        )}

        {/* Info Box */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
            <div className="text-sm text-blue-900">
              <p className="font-semibold mb-2">User Management Guidelines</p>
              <ul className="space-y-1 text-blue-800">
                <li>• Only users with allowed emails can log in to the system</li>
                <li>• Admins can manage users and have full access to all trust data</li>
                <li>• Regular users can view dashboards and upload data</li>
                <li>• You cannot remove your own access</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

