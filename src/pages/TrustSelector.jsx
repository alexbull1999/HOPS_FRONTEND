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
        <div className="card p-10">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="w-20 h-20 bg-primary-50 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xs">
              <Building2 className="text-primary-600" size={36} strokeWidth={2} />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-3 tracking-tight">
              Select Your Trust
            </h1>
            <p className="text-gray-600 leading-relaxed">
              Welcome, {user?.given_name || user?.name}! You have access to multiple trusts.
              <br />
              Please select which trust you'd like to view.
            </p>
          </div>

          {/* Trust List */}
          <div className="space-y-4">
            {memberships.map((membership) => (
              <button
                key={membership.trust_id}
                onClick={() => handleSelectTrust(membership.trust_id)}
                className="w-full bg-white border-2 border-gray-100 rounded-2xl p-5 hover:border-primary-300 hover:bg-primary-50 transition-all duration-200 text-left group shadow-xs hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center group-hover:bg-primary-100 transition-colors shadow-xs">
                      <Building2 className="text-primary-600" size={26} strokeWidth={2} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 text-lg tracking-tight">
                        {membership.trust_name}
                      </h3>
                      <div className="flex items-center gap-2 mt-2">
                        <span className={`text-xs font-medium px-3 py-1 rounded-xl ${
                          membership.role === 'ADMIN' 
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {membership.role}
                        </span>
                        <span className={`text-xs font-medium px-3 py-1 rounded-xl ${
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
                    className="text-gray-400 group-hover:text-primary-600 transition-colors" 
                    size={24} 
                    strokeWidth={2}
                  />
                </div>
              </button>
            ))}
          </div>

          {/* Footer Note */}
          <div className="mt-8 text-center text-sm text-gray-500">
            You can switch between trusts at any time from the dashboard.
          </div>
        </div>
      </div>
    </div>
  );
}

