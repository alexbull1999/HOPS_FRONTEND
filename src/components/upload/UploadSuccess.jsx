import { CheckCircle, TrendingUp, Users, Calendar, AlertTriangle } from 'lucide-react';
import { formatUploadSummary } from '../../hooks/useUpload';

/**
 * UploadSuccess Component
 * Displays success message and upload summary after successful upload
 */
const UploadSuccess = ({ uploadData, onUploadAnother, onGoToDashboard }) => {
  const summary = formatUploadSummary(uploadData);

  if (!summary) {
    return (
      <div className="bg-green-50 border-2 border-green-300 rounded-lg p-8 text-center">
        <div className="flex justify-center mb-4">
          <CheckCircle className="h-16 w-16 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-green-900 mb-2">Upload Successful!</h2>
        <p className="text-green-700">Your data has been uploaded successfully.</p>
      </div>
    );
  }

  const hasWarnings = summary.hasWarnings || summary.skippedRows > 0;

  return (
    <div className="space-y-6">
      {/* Success header */}
      <div className="bg-green-50 border-2 border-green-300 rounded-lg p-8 text-center">
        <div className="flex justify-center mb-4">
          <CheckCircle className="h-16 w-16 text-green-600" />
        </div>
        <h2 className="text-3xl font-bold text-green-900 mb-2">Upload Successful!</h2>
        <p className="text-lg text-green-700">
          Your data has been uploaded and processed successfully.
        </p>
        {hasWarnings && (
          <div className="mt-4 inline-flex items-center space-x-2 px-4 py-2 bg-amber-100 border border-amber-300 rounded-lg">
            <AlertTriangle className="text-amber-600" size={18} />
            <span className="text-sm font-medium text-amber-800">
              Some rows were skipped (see details below)
            </span>
          </div>
        )}
      </div>

      {/* Upload summary stats */}
      <div>
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Upload Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total rows processed */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="text-blue-600" size={24} />
              <span className="text-xs text-blue-600 font-medium uppercase tracking-wider">
                Processed
              </span>
            </div>
            <p className="text-3xl font-bold text-blue-900">
              {summary.processedRows.toLocaleString()}
            </p>
            <p className="text-sm text-blue-600 mt-1">Total rows</p>
          </div>

          {/* Rows inserted */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <CheckCircle className="text-green-600" size={24} />
              <span className="text-xs text-green-600 font-medium uppercase tracking-wider">
                Inserted
              </span>
            </div>
            <p className="text-3xl font-bold text-green-900">
              {summary.insertedRows.toLocaleString()}
            </p>
            <p className="text-sm text-green-600 mt-1">Valid rows</p>
          </div>

          {/* Rows skipped */}
          <div
            className={`${
              summary.skippedRows > 0
                ? 'bg-amber-50 border-amber-200'
                : 'bg-gray-50 border-gray-200'
            } border rounded-lg p-4`}
          >
            <div className="flex items-center justify-between mb-2">
              <AlertTriangle
                className={summary.skippedRows > 0 ? 'text-amber-600' : 'text-gray-400'}
                size={24}
              />
              <span
                className={`text-xs font-medium uppercase tracking-wider ${
                  summary.skippedRows > 0 ? 'text-amber-600' : 'text-gray-500'
                }`}
              >
                Skipped
              </span>
            </div>
            <p
              className={`text-3xl font-bold ${
                summary.skippedRows > 0 ? 'text-amber-900' : 'text-gray-500'
              }`}
            >
              {summary.skippedRows.toLocaleString()}
            </p>
            <p
              className={`text-sm mt-1 ${
                summary.skippedRows > 0 ? 'text-amber-600' : 'text-gray-500'
              }`}
            >
              Invalid rows
            </p>
          </div>

          {/* Success rate */}
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <Users className="text-purple-600" size={24} />
              <span className="text-xs text-purple-600 font-medium uppercase tracking-wider">
                Success Rate
              </span>
            </div>
            <p className="text-3xl font-bold text-purple-900">{summary.successRate}%</p>
            <p className="text-sm text-purple-600 mt-1">Data quality</p>
          </div>
        </div>
      </div>

      {/* Detailed summary (if available from backend) */}
      {summary.summary && Object.keys(summary.summary).length > 0 && (
        <div>
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Data Details</h3>
          <div className="bg-white border border-gray-200 rounded-lg divide-y divide-gray-200">
            {/* Date range */}
            {summary.summary.dateRange && (
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Calendar className="text-gray-400" size={20} />
                  <span className="text-sm font-medium text-gray-700">Date Range</span>
                </div>
                <span className="text-sm text-gray-900 font-semibold">
                  {summary.summary.dateRange.start} to {summary.summary.dateRange.end}
                </span>
              </div>
            )}

            {/* Consultant count */}
            {summary.summary.consultantCount && (
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Users className="text-gray-400" size={20} />
                  <span className="text-sm font-medium text-gray-700">Consultants</span>
                </div>
                <span className="text-sm text-gray-900 font-semibold">
                  {summary.summary.consultantCount}
                </span>
              </div>
            )}

            {/* Specialty count */}
            {summary.summary.specialtyCount && (
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <TrendingUp className="text-gray-400" size={20} />
                  <span className="text-sm font-medium text-gray-700">Specialties</span>
                </div>
                <span className="text-sm text-gray-900 font-semibold">
                  {summary.summary.specialtyCount}
                </span>
              </div>
            )}

            {/* Patient count (for EPR data) */}
            {summary.summary.patientCount && (
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Users className="text-gray-400" size={20} />
                  <span className="text-sm font-medium text-gray-700">Patients</span>
                </div>
                <span className="text-sm text-gray-900 font-semibold">
                  {summary.summary.patientCount.toLocaleString()}
                </span>
              </div>
            )}

            {/* Forecast periods (for demand forecast data) */}
            {summary.summary.forecastPeriods && (
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Calendar className="text-gray-400" size={20} />
                  <span className="text-sm font-medium text-gray-700">Forecast Period</span>
                </div>
                <span className="text-sm text-gray-900 font-semibold">
                  {summary.summary.forecastPeriods.start} to {summary.summary.forecastPeriods.end}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Upload ID (for reference) */}
      {summary.uploadId && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <p className="text-sm text-gray-600">
            <span className="font-medium">Upload ID:</span>{' '}
            <code className="bg-gray-200 px-2 py-1 rounded text-xs">{summary.uploadId}</code>
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Save this ID for reference if you need to contact support about this upload.
          </p>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={onGoToDashboard}
          className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-sm"
        >
          Go to Dashboard
        </button>
        <button
          onClick={onUploadAnother}
          className="flex-1 bg-white text-gray-700 px-6 py-3 rounded-lg font-semibold border-2 border-gray-300 hover:bg-gray-50 transition-colors"
        >
          Upload Another File
        </button>
      </div>

      {/* Next steps */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="text-sm font-semibold text-blue-900 mb-2">What's Next?</h4>
        <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
          <li>Your data is now available in the dashboard</li>
          <li>You can view performance metrics and analytics</li>
          <li>Upload additional data types to get more comprehensive insights</li>
          <li>Previous uploads can be replaced by uploading new files of the same type</li>
        </ul>
      </div>
    </div>
  );
};

export default UploadSuccess;

