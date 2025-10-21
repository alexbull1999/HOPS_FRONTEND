import { XCircle, AlertTriangle, RefreshCw, Mail } from 'lucide-react';
import { getUploadErrorMessage } from '../../hooks/useUpload';

/**
 * UploadError Component
 * Displays error message and suggestions after failed upload
 */
const UploadError = ({ error, onRetry, onStartOver }) => {
  const errorMessage = getUploadErrorMessage(error);
  const errorData = error?.response?.data?.error;

  // Check if we have specific error details
  const hasDetailedErrors = errorData && (errorData.details || errorData.field || errorData.row);

  return (
    <div className="space-y-6">
      {/* Error header */}
      <div className="bg-red-50 border-2 border-red-300 rounded-lg p-8 text-center">
        <div className="flex justify-center mb-4">
          <XCircle className="h-16 w-16 text-red-600" />
        </div>
        <h2 className="text-3xl font-bold text-red-900 mb-2">Upload Failed</h2>
        <p className="text-lg text-red-700">
          We encountered an error while processing your file.
        </p>
      </div>

      {/* Error message */}
      <div className="bg-red-50 border border-red-300 rounded-lg p-6">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <AlertTriangle className="text-red-600" size={24} />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-red-900 mb-2">Error Details</h3>
            <p className="text-red-800">{errorMessage}</p>

            {/* Detailed error information if available */}
            {hasDetailedErrors && (
              <div className="mt-4 bg-red-100 border border-red-200 rounded p-4 space-y-2">
                {errorData.field && (
                  <p className="text-sm text-red-900">
                    <span className="font-semibold">Field:</span>{' '}
                    <code className="bg-red-200 px-2 py-0.5 rounded">{errorData.field}</code>
                  </p>
                )}
                {errorData.row && (
                  <p className="text-sm text-red-900">
                    <span className="font-semibold">Row:</span> {errorData.row}
                  </p>
                )}
                {errorData.details && (
                  <p className="text-sm text-red-900">
                    <span className="font-semibold">Details:</span> {errorData.details}
                  </p>
                )}
              </div>
            )}

            {/* Error code if available */}
            {errorData?.code && (
              <p className="mt-3 text-sm text-red-700">
                <span className="font-medium">Error Code:</span>{' '}
                <code className="bg-red-100 px-2 py-0.5 rounded text-xs">{errorData.code}</code>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Common solutions */}
      <div>
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Common Solutions</h3>
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-6">
          <h4 className="text-sm font-semibold text-amber-900 mb-3">Try these fixes:</h4>
          <ul className="space-y-2 text-sm text-amber-800">
            <li className="flex items-start space-x-2">
              <span className="text-amber-600 font-bold mt-0.5">•</span>
              <span>
                <strong>Check your column headers:</strong> Ensure they match the expected format
                for the selected data type
              </span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-amber-600 font-bold mt-0.5">•</span>
              <span>
                <strong>Verify data types:</strong> Ensure dates are in the correct format and
                numbers don't contain text
              </span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-amber-600 font-bold mt-0.5">•</span>
              <span>
                <strong>Remove extra rows:</strong> Delete any header rows, summary rows, or blank
                rows from your file
              </span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-amber-600 font-bold mt-0.5">•</span>
              <span>
                <strong>Check file size:</strong> Ensure your file is under 500MB
              </span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-amber-600 font-bold mt-0.5">•</span>
              <span>
                <strong>Try a different format:</strong> If using CSV, try converting to Excel
                (XLSX) or vice versa
              </span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-amber-600 font-bold mt-0.5">•</span>
              <span>
                <strong>Check your internet connection:</strong> Large files require a stable
                connection
              </span>
            </li>
          </ul>
        </div>
      </div>

      {/* Specific error type guidance */}
      {errorData?.code === 'MISSING_REQUIRED_COLUMN' && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-blue-900 mb-2">
            Missing Required Column Guidance
          </h4>
          <p className="text-sm text-blue-700">
            Your file is missing a required column. Double-check that the first row of your file
            contains all required column headers, and that they're spelled exactly as expected
            (column names are case-insensitive, but must match otherwise).
          </p>
        </div>
      )}

      {errorData?.code === 'INVALID_DATA_TYPE' && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-blue-900 mb-2">
            Invalid Data Type Guidance
          </h4>
          <p className="text-sm text-blue-700">
            One or more cells in your file contain data in an incorrect format. Check the row
            mentioned above and ensure:
          </p>
          <ul className="mt-2 text-sm text-blue-700 list-disc list-inside space-y-1">
            <li>Date fields use YYYY-MM-DD format (e.g., 2024-01-15)</li>
            <li>Number fields don't contain text or special characters</li>
            <li>Text fields don't exceed maximum length limits</li>
          </ul>
        </div>
      )}

      {errorData?.code === 'FILE_TOO_LARGE' && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-blue-900 mb-2">File Too Large Guidance</h4>
          <p className="text-sm text-blue-700">
            Your file exceeds the maximum size limit. Try:
          </p>
          <ul className="mt-2 text-sm text-blue-700 list-disc list-inside space-y-1">
            <li>Splitting your data into multiple files by date range</li>
            <li>Removing any unnecessary columns</li>
            <li>Saving the file in a more compressed format</li>
          </ul>
        </div>
      )}

      {(error?.response?.status >= 500 || error?.code === 'ERR_NETWORK') && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-blue-900 mb-2">Server or Network Issue</h4>
          <p className="text-sm text-blue-700">
            This appears to be a server or network problem rather than an issue with your file.
            Please wait a few minutes and try again. If the problem persists, contact support.
          </p>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={onRetry}
          className="flex-1 flex items-center justify-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-sm"
        >
          <RefreshCw size={20} />
          <span>Try Again</span>
        </button>
        <button
          onClick={onStartOver}
          className="flex-1 bg-white text-gray-700 px-6 py-3 rounded-lg font-semibold border-2 border-gray-300 hover:bg-gray-50 transition-colors"
        >
          Start Over
        </button>
      </div>

      {/* Contact support */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <Mail className="text-gray-600 flex-shrink-0" size={20} />
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-1">Need Help?</h4>
            <p className="text-sm text-gray-600">
              If you continue to experience issues, please contact support with:
            </p>
            <ul className="mt-2 text-sm text-gray-600 list-disc list-inside space-y-1">
              <li>The error message shown above</li>
              <li>The file you're trying to upload</li>
              <li>A description of what data type you selected</li>
            </ul>
            {errorData?.code && (
              <p className="mt-3 text-xs text-gray-500">
                Error Reference: <code className="bg-gray-200 px-2 py-0.5 rounded">{errorData.code}</code>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadError;

