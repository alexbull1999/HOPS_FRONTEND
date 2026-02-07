import { Link, useLocation } from 'react-router-dom';
import { Activity, Upload, TrendingUp } from 'lucide-react';
import Logo from '../common/Logo';
import UserProfileDropdown from '../common/UserProfileDropdown';
import TrustSwitcher from '../common/TrustSwitcher';
import DateRangeFilter from './DateRangeFilter';
import { TABS, TAB_LABELS } from '../../utils/constants';
import { useAuth } from '../../context/AuthContext';
import { isUserAdmin } from '../../utils/adminHelpers';

/**
 * DashboardHeader component - top navigation bar for dashboard
 * 
 * @param {Object} props
 * @param {string} props.activeTab - Current tab ('outpatients' or 'theatres')
 * @param {Function} props.onTabChange - Tab change handler
 * @param {string} props.dateRange - Current date range
 * @param {Function} props.onDateRangeChange - Date range change handler
 */
const DashboardHeader = ({ 
  activeTab, 
  onTabChange, 
  dateRange, 
  onDateRangeChange 
}) => {
  const location = useLocation();
  const { user, selectedTrustId } = useAuth();

  const isActive = (path) => location.pathname === path;
  
  // Check if user is admin to show Upload link
  const isAdmin = isUserAdmin(user, selectedTrustId);

  return (
    <div className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-10 shadow-xs">
      <div className="max-w-7xl mx-auto px-6">
        {/* Top Row: Logo and Main Navigation */}
        <div className="flex items-center justify-between py-4 border-b border-gray-100">
          {/* Logo */}
          <Logo size="small" showText={true} />

          {/* Main Navigation Links */}
          <nav className="flex items-center gap-2">
            <Link
              to="/dashboard"
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                isActive('/dashboard')
                  ? 'bg-primary-50 text-primary-700 shadow-xs'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-2">
                <Activity size={18} strokeWidth={2} />
                Dashboard
              </div>
            </Link>
            {/* Only show Upload link to admin users */}
            {isAdmin && (
              <Link
                to="/upload"
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  isActive('/upload')
                    ? 'bg-primary-50 text-primary-700 shadow-xs'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Upload size={18} strokeWidth={2} />
                  Upload
                </div>
              </Link>
            )}
            <Link
              to="/forecasting"
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                isActive('/forecasting')
                  ? 'bg-primary-50 text-primary-700 shadow-xs'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-2">
                <TrendingUp size={18} strokeWidth={2} />
                Forecasting
              </div>
            </Link>
          </nav>

          {/* Trust Switcher and User Profile */}
          <div className="flex items-center gap-4">
            <TrustSwitcher />
            <UserProfileDropdown />
          </div>
        </div>

        {/* Bottom Row: Tab Navigation and Filters (only show if activeTab is provided) */}
        {activeTab && onTabChange && (
          <div className="flex items-center justify-between py-4">
            {/* Tab Navigation */}
            <div className="flex bg-gray-100 rounded-xl p-1.5">
              <button
                onClick={() => onTabChange(TABS.OUTPATIENTS)}
                className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                  activeTab === TABS.OUTPATIENTS
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {TAB_LABELS[TABS.OUTPATIENTS]}
              </button>
              <button
                onClick={() => onTabChange(TABS.THEATRES)}
                className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                  activeTab === TABS.THEATRES
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {TAB_LABELS[TABS.THEATRES]}
              </button>
            </div>

            {/* Date Range Filter */}
            {dateRange && onDateRangeChange && (
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-600 font-medium">Time period for data:</span>
                <DateRangeFilter 
                  value={dateRange} 
                  onChange={onDateRangeChange}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardHeader;

