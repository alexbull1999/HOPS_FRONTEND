import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Settings, LogOut, ChevronDown, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { isUserAdmin } from '../../utils/adminHelpers';
import { logger } from '../../utils/logger';

export default function UserProfileDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout, loading, selectedTrustId } = useAuth();
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Check if user is admin
  const isAdmin = isUserAdmin(user, selectedTrustId);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const handleLogout = async () => {
    setIsOpen(false);
    try {
      await logout();
    } catch (error) {
      logger.errorProd('Logout failed in UserProfileDropdown', error);
    }
  };

  const handleNavigateToAccount = () => {
    setIsOpen(false);
    navigate('/account');
  };

  const handleNavigateToAdmin = () => {
    setIsOpen(false);
    navigate('/admin');
  };

  // Get user initials for avatar
  const getInitials = () => {
    if (user?.name) {
      return user.name
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
    if (user?.email) {
      return user.email[0].toUpperCase();
    }
    return 'U';
  };

  // Get display name
  const getDisplayName = () => {
    return user?.name || user?.email || 'User';
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Profile Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        {/* Avatar Circle */}
        <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-medium text-sm">
          {getInitials()}
        </div>
        
        {/* User Name (hidden on mobile) */}
        <span className="hidden md:block text-sm font-medium text-gray-700">
          {getDisplayName()}
        </span>
        
        {/* Chevron Icon */}
        <ChevronDown 
          className={`hidden md:block h-4 w-4 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} 
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-[60]">
          {/* User Info Section */}
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-sm font-medium text-gray-900">{user?.name || 'User'}</p>
            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            {user?.trust_name && (
              <p className="text-xs text-gray-500 mt-1">{user.trust_name}</p>
            )}
          </div>

          {/* Menu Items */}
          <button
            onClick={handleNavigateToAccount}
            className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <User className="h-4 w-4" />
            <span>My Account</span>
          </button>

          <button
            onClick={handleNavigateToAccount}
            className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Settings className="h-4 w-4" />
            <span>Settings</span>
          </button>

          {/* Admin Center - Only show for admins */}
          {isAdmin && (
            <>
              <div className="border-t border-gray-100 my-1"></div>
              <button
                onClick={handleNavigateToAdmin}
                className="w-full flex items-center gap-3 px-4 py-2 text-sm text-blue-700 hover:bg-blue-50 transition-colors font-medium"
              >
                <Shield className="h-4 w-4" />
                <span>Admin Center</span>
              </button>
            </>
          )}

          {/* Divider */}
          <div className="border-t border-gray-100 my-1"></div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            disabled={loading}
            className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
          >
            <LogOut className="h-4 w-4" />
            <span>{loading ? 'Signing out...' : 'Logout'}</span>
          </button>
        </div>
      )}
    </div>
  );
}

