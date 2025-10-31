import { Link, useLocation } from 'react-router-dom';
import { Activity, Upload, TrendingUp } from 'lucide-react';
import UserProfileDropdown from '../common/UserProfileDropdown';
import TrustSwitcher from '../common/TrustSwitcher';
import DateRangeFilter from './DateRangeFilter';
import { TABS, TAB_LABELS } from '../../utils/constants';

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

  const isActive = (path) => location.pathname === path;

  return (
    <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-6">
        {/* Top Row: Logo and Main Navigation */}
        <div className="flex items-center justify-between py-4 border-b border-gray-100">
          {/* Logo */}
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <Activity className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">HOPS</h1>
              <p className="text-xs text-gray-500">Hospital Operations Performance System</p>
            </div>
          </div>

          {/* Main Navigation Links */}
          <nav className="flex items-center gap-1">
            <Link
              to="/dashboard"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive('/dashboard')
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-2">
                <Activity size={16} />
                Dashboard
              </div>
            </Link>
            <Link
              to="/upload"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive('/upload')
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-2">
                <Upload size={16} />
                Upload
              </div>
            </Link>
            <Link
              to="/forecasting"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive('/forecasting')
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-2">
                <TrendingUp size={16} />
                Forecasting
              </div>
            </Link>
          </nav>

          {/* Trust Switcher and User Profile */}
          <div className="flex items-center gap-3">
            <TrustSwitcher />
            <UserProfileDropdown />
          </div>
        </div>

        {/* Bottom Row: Tab Navigation and Filters (only show if activeTab is provided) */}
        {activeTab && onTabChange && (
          <div className="flex items-center justify-between py-3">
            {/* Tab Navigation */}
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => onTabChange(TABS.OUTPATIENTS)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  activeTab === TABS.OUTPATIENTS
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {TAB_LABELS[TABS.OUTPATIENTS]}
              </button>
              <button
                onClick={() => onTabChange(TABS.THEATRES)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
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
              <DateRangeFilter 
                value={dateRange} 
                onChange={onDateRangeChange}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardHeader;

