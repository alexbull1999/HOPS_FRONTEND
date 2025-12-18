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
      <div className="pt-28 pb-10 bg-white border-b border-gray-100 shadow-xs">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-5">
            {/* Large Avatar */}
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-primary-600 to-primary-700 text-white flex items-center justify-center font-bold text-3xl shadow-lg">
              {user?.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 
               user?.email ? user.email[0].toUpperCase() : 'U'}
            </div>
            
            <div>
              <h1 className="text-4xl font-bold text-gray-900 tracking-tight">
                {user?.name || 'My Account'}
              </h1>
              <p className="text-gray-600 mt-2 font-light">
                Manage your account information and settings
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Account Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Account Information Card */}
        <div className="card overflow-hidden">
          <div className="px-8 py-5 border-b border-gray-100 bg-gray-50">
            <h2 className="text-xl font-bold text-gray-900 tracking-tight">Account Information</h2>
          </div>
          
          <div className="p-8">
            <dl className="space-y-7">
              {infoItems.map((item) => (
                <div key={item.label} className="flex items-start gap-5">
                  <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-primary-50 flex items-center justify-center shadow-xs">
                    <item.icon className="h-6 w-6 text-primary-600" strokeWidth={2} />
                  </div>
                  <div className="flex-grow">
                    <dt className="text-sm font-semibold text-gray-500 uppercase tracking-wide">{item.label}</dt>
                    <dd className="mt-2 text-base text-gray-900 font-medium">{item.value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Authentication Status Card */}
        <div className="mt-8 card overflow-hidden">
          <div className="px-8 py-5 border-b border-gray-100 bg-gray-50">
            <h2 className="text-xl font-bold text-gray-900 tracking-tight">Authentication Status</h2>
          </div>
          
          <div className="p-8">
            <div className="flex items-center gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-green-50 flex items-center justify-center shadow-xs">
                <CheckCircle2 className="h-7 w-7 text-green-600" strokeWidth={2} />
              </div>
              <div>
                <p className="text-base font-semibold text-gray-900">
                  Signed in with Microsoft Entra ID
                </p>
                <p className="text-sm text-gray-500 mt-1 leading-relaxed">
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

