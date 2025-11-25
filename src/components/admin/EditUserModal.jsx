import { useState } from 'react';
import { X, Shield, User } from 'lucide-react';

export default function EditUserModal({ user, onClose, onSave, isLoading }) {
  const [role, setRole] = useState(user.role);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ role });
  };

  const roleChanged = role !== user.role;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Shield className="text-blue-600" size={20} />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Edit User Role</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* User Info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-medium">
                {user.firstName[0]}{user.lastName[0]}
              </div>
              <div>
                <p className="font-medium text-gray-900">
                  {user.firstName} {user.lastName}
                </p>
                <p className="text-sm text-gray-600">{user.email}</p>
              </div>
            </div>
          </div>

          {/* Role Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Select Role
            </label>
            
            <div className="space-y-2">
              {/* User Option */}
              <label className="flex items-start gap-3 p-3 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                style={{ borderColor: role === 'user' ? '#2563eb' : '#e5e7eb' }}>
                <input
                  type="radio"
                  name="role"
                  value="user"
                  checked={role === 'user'}
                  onChange={(e) => setRole(e.target.value)}
                  className="mt-1"
                  disabled={isLoading}
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <User className="text-gray-600" size={16} />
                    <span className="font-medium text-gray-900">User</span>
                  </div>
                  <p className="text-xs text-gray-600 mt-1">
                    Can view dashboards and upload data
                  </p>
                </div>
              </label>

              {/* Admin Option */}
              <label className="flex items-start gap-3 p-3 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                style={{ borderColor: role === 'admin' ? '#2563eb' : '#e5e7eb' }}>
                <input
                  type="radio"
                  name="role"
                  value="admin"
                  checked={role === 'admin'}
                  onChange={(e) => setRole(e.target.value)}
                  className="mt-1"
                  disabled={isLoading}
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Shield className="text-blue-600" size={16} />
                    <span className="font-medium text-gray-900">Admin</span>
                  </div>
                  <p className="text-xs text-gray-600 mt-1">
                    Full access including user management
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* Warning if changing to/from admin */}
          {roleChanged && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <p className="text-sm text-yellow-800">
                {role === 'admin' 
                  ? '⚠️ This user will gain full administrative privileges'
                  : '⚠️ This user will lose administrative privileges'}
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || !roleChanged}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

