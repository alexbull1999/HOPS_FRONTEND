import { ArrowLeft, Upload as UploadIcon, HelpCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import UploadWizard from '../components/upload/UploadWizard';

/**
 * Upload Page
 * Main page for uploading data files
 * Accessible only to authenticated users
 */
export default function Upload() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Main Navigation Header (no tabs for upload page) */}
      <DashboardHeader />
      
      {/* Page header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          {/* Back button */}
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition-colors text-sm font-medium"
          >
            <ArrowLeft size={18} />
            <span>Back to Dashboard</span>
          </button>

          {/* Title and description */}
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <UploadIcon className="text-blue-600" size={24} />
                </div>
                <h1 className="text-2xl font-bold text-gray-900">Upload Data</h1>
              </div>
              <p className="text-gray-600 max-w-3xl">
                Upload your hospital data to Omnia. We support Job Planning, EPR (Electronic Patient Records), 
                and Demand Forecasting data in CSV or Excel formats.
              </p>
            </div>

            {/* Help button */}
            <button
              onClick={() => {
                // Could open a help modal or navigate to documentation
                alert('Help documentation coming soon!');
              }}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <HelpCircle size={18} className="text-gray-600" />
              <span className="text-gray-700 font-medium">Help</span>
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
                <li>• Job Planning (Format 1 & 2)</li>
                <li>• EPR Outpatients</li>
                <li>• EPR Theatres</li>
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

