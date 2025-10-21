import { User, Mail, Building2, Shield, Calendar, CheckCircle2 } from 'lucide-react';
import Navigation from '../components/marketing/Navigation';
import { useAuth } from '../context/AuthContext';

export default function Account() {
  const { user, account } = useAuth();

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  const infoItems = [
    {
      icon: Mail,
      label: 'Email',
      value: user?.email || account?.username || 'Not available',
    },
    {
      icon: User,
      label: 'Full Name',
      value: user?.name || user?.displayName || 'Not available',
    },
    {
      icon: Building2,
      label: 'NHS Trust',
      value: user?.trust_name || user?.organization || 'Not available',
    },
    {
      icon: Shield,
      label: 'Role',
      value: user?.role || user?.user_role || 'Standard User',
    },
    {
      icon: Calendar,
      label: 'Account Created',
      value: formatDate(user?.created_at || user?.createdAt),
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      {/* Account Header */}
      <div className="pt-24 pb-8 bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            {/* Large Avatar */}
            <div className="w-20 h-20 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold text-2xl">
              {user?.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 
               user?.email ? user.email[0].toUpperCase() : 'U'}
            </div>
            
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {user?.name || 'My Account'}
              </h1>
              <p className="text-gray-600 mt-1">
                Manage your account information and settings
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Account Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Account Information Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h2 className="text-lg font-semibold text-gray-900">Account Information</h2>
          </div>
          
          <div className="p-6">
            <dl className="space-y-6">
              {infoItems.map((item) => (
                <div key={item.label} className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                    <item.icon className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="flex-grow">
                    <dt className="text-sm font-medium text-gray-500">{item.label}</dt>
                    <dd className="mt-1 text-base text-gray-900">{item.value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Authentication Status Card */}
        <div className="mt-6 bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h2 className="text-lg font-semibold text-gray-900">Authentication Status</h2>
          </div>
          
          <div className="p-6">
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Signed in with Microsoft Entra ID
                </p>
                <p className="text-sm text-gray-500 mt-0.5">
                  Your account is secured with enterprise authentication
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Permissions Card (if user has permissions data) */}
        {user?.permissions && Array.isArray(user.permissions) && user.permissions.length > 0 && (
          <div className="mt-6 bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <h2 className="text-lg font-semibold text-gray-900">Permissions</h2>
            </div>
            
            <div className="p-6">
              <ul className="space-y-2">
                {user.permissions.map((permission, index) => (
                  <li key={index} className="flex items-center gap-2 text-sm text-gray-700">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>{permission}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Debug Info (Development Only) */}
        {import.meta.env.DEV && (
          <div className="mt-6 bg-gray-100 rounded-lg border border-gray-300 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-300 bg-gray-200">
              <h2 className="text-sm font-semibold text-gray-700">Debug: User Object</h2>
            </div>
            <div className="p-6">
              <pre className="text-xs text-gray-600 overflow-auto">
                {JSON.stringify(user, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

