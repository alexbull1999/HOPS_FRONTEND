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

