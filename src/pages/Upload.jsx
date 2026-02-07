import { ArrowLeft, Upload as UploadIcon, HelpCircle, Shield, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { isUserAdmin } from '../utils/adminHelpers';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import UploadWizard from '../components/upload/UploadWizard';
import LoadingSpinner from '../components/common/LoadingSpinner';

/**
 * Upload Page
 * Main page for uploading data files
 * Accessible only to admin users
 */
export default function Upload() {
  const navigate = useNavigate();
  const { user, selectedTrustId, selectedTrust, loading } = useAuth();

  // Check if user is admin
  const isAdmin = isUserAdmin(user, selectedTrustId);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <DashboardHeader />
        <div className="flex items-center justify-center py-20">
          <LoadingSpinner size="large" />
        </div>
      </div>
    );
  }

  // Access denied for non-admin users
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gray-50">
        <DashboardHeader />
        <div className="max-w-3xl mx-auto px-6 py-12">
          <div className="bg-white rounded-lg border border-gray-200 p-8 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Shield className="text-red-600" size={24} />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-gray-900 mb-2">Admin Access Required</h2>
                <p className="text-gray-600 mb-4 leading-relaxed">
                  You do not have permission to access the Upload Portal. Only trust administrators 
                  can upload data to maintain information governance standards.
                </p>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="text-blue-600 flex-shrink-0 mt-0.5" size={18} />
                    <p className="text-sm text-blue-900">
                      If you need to upload data, please contact your trust administrator to request admin access.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/dashboard')}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  Return to Dashboard
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* Main Navigation Header (no tabs for upload page) */}
      <DashboardHeader />
      
      {/* Page header */}
      <div className="bg-white border-b border-gray-100 shadow-xs">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Back button */}
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors duration-200 text-sm font-semibold"
          >
            <ArrowLeft size={18} strokeWidth={2} />
            <span>Back to Dashboard</span>
          </button>

          {/* Title and description */}
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-4 mb-3">
                <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center shadow-xs">
                  <UploadIcon className="text-primary-600" size={26} strokeWidth={2} />
                </div>
                <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Upload Data</h1>
              </div>
              <p className="text-gray-600 max-w-3xl leading-relaxed">
                Upload your hospital data to Omnia. We support Consultant Job Planning, EPR (Electronic Patient Records), 
                Activity Planning, and Demand Forecasting data in CSV or Excel formats.
              </p>
            </div>

            {/* Help button */}
            <button
              onClick={() => {
                // Could open a help modal or navigate to documentation
                alert('Help documentation coming soon!');
              }}
              className="flex items-center gap-2 px-5 py-3 border-2 border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 shadow-xs"
            >
              <HelpCircle size={20} className="text-gray-600" strokeWidth={2} />
              <span className="text-gray-700 font-semibold">Help</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="py-8">
        <div className="max-w-7xl mx-auto px-6">
          <UploadWizard />
        </div>
      </div>

      {/* Footer info */}
      <div className="py-8 bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-2">Supported Data Types</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Demand Forecasting Data</li>
                <li>• Consultant Job Planning</li>
                <li>• EPR Outpatients</li>
                <li>• EPR Theatres</li>
                <li>• Activity Planning</li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-2">File Requirements</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Formats: CSV, XLS, XLSX</li>
                <li>• Max size: 500 MB</li>
                <li>• First row must contain headers</li>
                <li>• No summary rows or extra headers</li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-2">Data Security</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• All uploads are encrypted</li>
                <li>• Data is isolated per NHS trust</li>
                <li>• Compliant with NHS standards</li>
                <li>• Automatic validation and checks</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

