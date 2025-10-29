import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Building2, ChevronRight } from 'lucide-react';

/**
 * TrustSelector - Page for users to select which trust they want to view
 * Shown when user has multiple trust memberships
 */
export default function TrustSelector() {
  const { memberships, selectTrust, user } = useAuth();
  const navigate = useNavigate();

  const handleSelectTrust = (trustId) => {
    const success = selectTrust(trustId);
    if (success) {
      // Redirect to dashboard after selection
      navigate('/dashboard');
    }
  };

  if (!memberships || memberships.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">No trust memberships found</p>
        </div>
      </div>
    );
  }

  // If only one trust, auto-select and redirect
  if (memberships.length === 1) {
    handleSelectTrust(memberships[0].trust_id);
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <div className="bg-white rounded-lg shadow-lg p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Building2 className="text-blue-600" size={32} />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Select Your Trust
            </h1>
            <p className="text-gray-600">
              Welcome, {user?.given_name || user?.name}! You have access to multiple trusts.
              <br />
              Please select which trust you'd like to view.
            </p>
          </div>

          {/* Trust List */}
          <div className="space-y-3">
            {memberships.map((membership) => (
              <button
                key={membership.trust_id}
                onClick={() => handleSelectTrust(membership.trust_id)}
                className="w-full bg-white border-2 border-gray-200 rounded-lg p-4 hover:border-blue-500 hover:bg-blue-50 transition-all text-left group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                      <Building2 className="text-blue-600" size={24} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 text-lg">
                        {membership.trust_name}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          membership.role === 'ADMIN' 
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {membership.role}
                        </span>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          membership.status === 'ACTIVE'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {membership.status}
                        </span>
                      </div>
                    </div>
                  </div>
                  <ChevronRight 
                    className="text-gray-400 group-hover:text-blue-600 transition-colors" 
                    size={24} 
                  />
                </div>
              </button>
            ))}
          </div>

          {/* Footer Note */}
          <div className="mt-6 text-center text-sm text-gray-500">
            You can switch between trusts at any time from the dashboard.
          </div>
        </div>
      </div>
    </div>
  );
}

