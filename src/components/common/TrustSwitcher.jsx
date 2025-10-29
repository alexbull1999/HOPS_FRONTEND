import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Building2, ChevronDown, Check } from 'lucide-react';

/**
 * TrustSwitcher - Dropdown to switch between trusts (for multi-trust users)
 * Shows in dashboard header
 */
export default function TrustSwitcher() {
  const { memberships, selectedTrust, selectTrust } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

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

  // Don't show if user only has one trust
  if (!memberships || memberships.length <= 1) {
    return null;
  }

  const handleSelectTrust = (trustId) => {
    selectTrust(trustId);
    setIsOpen(false);
    // Page will refresh with new trust data
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Current Trust Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <Building2 className="h-5 w-5 text-blue-600" />
        <div className="text-left hidden md:block">
          <div className="text-sm font-medium text-gray-900">
            {selectedTrust?.trust_name || 'Select Trust'}
          </div>
        </div>
        <ChevronDown 
          className={`h-4 w-4 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} 
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
          {/* Header */}
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Switch Trust
            </p>
          </div>

          {/* Trust List */}
          {memberships.map((membership) => (
            <button
              key={membership.trust_id}
              onClick={() => handleSelectTrust(membership.trust_id)}
              className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors ${
                selectedTrust?.trust_id === membership.trust_id ? 'bg-blue-50' : ''
              }`}
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                selectedTrust?.trust_id === membership.trust_id 
                  ? 'bg-blue-100' 
                  : 'bg-gray-100'
              }`}>
                <Building2 
                  className={selectedTrust?.trust_id === membership.trust_id 
                    ? 'text-blue-600' 
                    : 'text-gray-600'
                  } 
                  size={20} 
                />
              </div>
              
              <div className="flex-1 text-left">
                <p className={`text-sm font-medium ${
                  selectedTrust?.trust_id === membership.trust_id 
                    ? 'text-blue-900' 
                    : 'text-gray-900'
                }`}>
                  {membership.trust_name}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className={`text-xs px-1.5 py-0.5 rounded ${
                    membership.role === 'ADMIN'
                      ? 'bg-purple-100 text-purple-700'
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {membership.role}
                  </span>
                </div>
              </div>

              {selectedTrust?.trust_id === membership.trust_id && (
                <Check className="h-5 w-5 text-blue-600 flex-shrink-0" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

