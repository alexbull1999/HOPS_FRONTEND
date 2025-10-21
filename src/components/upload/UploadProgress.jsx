import { Loader, AlertCircle } from 'lucide-react';

/**
 * UploadProgress Component
 * Shows upload progress with status messages
 * Warns user not to close the window
 */
const UploadProgress = ({ 
  isUploading, 
  uploadProgress = 0, 
  statusMessage = 'Uploading...' 
}) => {
  if (!isUploading) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Uploading Data</h2>
        <p className="text-gray-600">
          Please wait while your file is being uploaded and processed.
        </p>
      </div>

      {/* Upload animation and status */}
      <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-8">
        <div className="flex flex-col items-center space-y-6">
          {/* Spinner */}
          <div className="relative">
            <Loader className="animate-spin h-16 w-16 text-blue-600" />
          </div>

          {/* Status message */}
          <div className="text-center">
            <p className="text-lg font-semibold text-blue-900">{statusMessage}</p>
            <p className="text-sm text-blue-700 mt-1">This may take several minutes for large files</p>
          </div>

          {/* Progress bar (if progress is available) */}
          {uploadProgress > 0 && (
            <div className="w-full max-w-md">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-blue-700">Progress</span>
                <span className="text-sm font-medium text-blue-900">{uploadProgress}%</span>
              </div>
              <div className="w-full bg-blue-200 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-blue-600 h-3 rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Processing stages indicator */}
          <div className="w-full max-w-md space-y-2">
            <div className="flex items-center space-x-3 text-sm">
              <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <span className="text-gray-700">Uploading file</span>
            </div>
            <div className="flex items-center space-x-3 text-sm">
              <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-300 flex items-center justify-center">
                <Loader className="w-4 h-4 text-white animate-spin" />
              </div>
              <span className="text-gray-700">Validating data</span>
            </div>
            <div className="flex items-center space-x-3 text-sm">
              <div className="flex-shrink-0 w-6 h-6 rounded-full bg-gray-300 flex items-center justify-center">
                <span className="text-white text-xs">3</span>
              </div>
              <span className="text-gray-400">Processing and storing</span>
            </div>
          </div>
        </div>
      </div>

      {/* Warning message */}
      <div className="bg-amber-50 border border-amber-300 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <AlertCircle className="text-amber-600" size={20} />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-amber-900">Please wait</h3>
            <p className="mt-1 text-sm text-amber-700">
              Do not close this window or navigate away until the upload is complete. Closing the window may result in an incomplete upload.
            </p>
          </div>
        </div>
      </div>

      {/* Additional info */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h4 className="text-sm font-medium text-gray-900 mb-2">What's happening?</h4>
        <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
          <li>Your file is being uploaded to the server</li>
          <li>The data is being validated and checked for errors</li>
          <li>Valid records are being processed and stored in the database</li>
          <li>You'll see a summary when the process is complete</li>
        </ul>
      </div>
    </div>
  );
};

export default UploadProgress;

