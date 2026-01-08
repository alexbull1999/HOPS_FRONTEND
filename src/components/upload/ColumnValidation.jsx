import { useState } from 'react';
import { CheckCircle, AlertTriangle, XCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { EXPECTED_COLUMNS } from '../../services/upload';

/**
 * ColumnValidation Component
 * Compares detected columns against expected columns for the data type
 * Shows warnings for missing columns but doesn't block upload
 */
const ColumnValidation = ({ dataType, detectedColumns }) => {
  const [showAllColumns, setShowAllColumns] = useState(false);
  const [showMissingColumns, setShowMissingColumns] = useState(true);
  const [showExtraColumns, setShowExtraColumns] = useState(false);

  if (!detectedColumns || detectedColumns.length === 0) {
    return (
      <div className="rounded-lg bg-red-50 border border-red-200 p-4">
        <div className="flex items-start space-x-3">
          <XCircle className="text-red-600 flex-shrink-0" size={20} />
          <div>
            <h3 className="text-sm font-medium text-red-900">No columns detected</h3>
            <p className="mt-1 text-sm text-red-700">
              Unable to detect columns in your file. Please ensure the first row contains column headers.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const expectedColumnsData = EXPECTED_COLUMNS[dataType];
  
  // Special handling for Job Planning (two-tab format)
  if (expectedColumnsData && typeof expectedColumnsData === 'object' && expectedColumnsData.tab1) {
    return (
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Column Validation</h2>
          <p className="text-gray-600">
            Job Planning files with multiple tabs are validated by the backend.
          </p>
        </div>

        <div className="rounded-lg bg-blue-50 border-2 border-blue-300 p-6">
          <div className="flex items-start space-x-3">
            <svg className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">
                Two-Tab Format Detected
              </h3>
              <p className="text-sm text-blue-800 mb-4">
                {expectedColumnsData.note}
              </p>
              
              <div className="space-y-3">
                <div className="bg-white rounded-lg p-4 border border-blue-200">
                  <h4 className="font-semibold text-blue-900 mb-2">Tab 1: "Job plan data - I"</h4>
                  <p className="text-sm text-gray-700 mb-2">Consultant summary with PA breakdowns</p>
                  <div className="flex flex-wrap gap-2">
                    {expectedColumnsData.tab1.map((col, idx) => (
                      <code key={idx} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        {col}
                      </code>
                    ))}
                    <span className="text-xs text-gray-500 px-2 py-1">+ more columns</span>
                  </div>
                </div>
                
                <div className="bg-white rounded-lg p-4 border border-blue-200">
                  <h4 className="font-semibold text-blue-900 mb-2">Tab 2: "Job plan data - II"</h4>
                  <p className="text-sm text-gray-700 mb-2">Scheduled activities for consultants</p>
                  <div className="flex flex-wrap gap-2">
                    {expectedColumnsData.tab2.map((col, idx) => (
                      <code key={idx} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        {col}
                      </code>
                    ))}
                    <span className="text-xs text-gray-500 px-2 py-1">+ more columns</span>
                  </div>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-blue-200">
                <p className="text-sm text-blue-800">
                  ✓ The backend will validate both tabs and their required columns during upload.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-green-50 border border-green-300 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <CheckCircle className="text-green-600 flex-shrink-0" size={24} />
            <div>
              <h3 className="text-sm font-medium text-green-900">Ready to proceed</h3>
              <p className="mt-1 text-sm text-green-700">
                Your file will be validated when you upload. Make sure it contains both required tabs.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  const expectedColumns = Array.isArray(expectedColumnsData) ? expectedColumnsData : [];
  
  // Normalize column names for comparison (case-insensitive, trim whitespace)
  const normalizeColumn = (col) => String(col || '').trim().toLowerCase();
  
  const detectedNormalized = detectedColumns.map(normalizeColumn);
  const expectedNormalized = expectedColumns.map(normalizeColumn);

  // Find matching, missing, and extra columns
  const matchingColumns = expectedColumns.filter((col) =>
    detectedNormalized.includes(normalizeColumn(col))
  );

  const missingColumns = expectedColumns.filter(
    (col) => !detectedNormalized.includes(normalizeColumn(col))
  );

  const extraColumns = detectedColumns.filter(
    (col) => !expectedNormalized.includes(normalizeColumn(col))
  );

  // Calculate validation status
  const hasMissingColumns = missingColumns.length > 0;
  const hasExtraColumns = extraColumns.length > 0;

  // Determine overall status
  let overallStatus = 'success';
  let overallMessage = 'All expected columns are present';
  let overallIcon = CheckCircle;

  if (hasMissingColumns) {
    overallStatus = 'warning';
    overallMessage = `${missingColumns.length} expected column${missingColumns.length === 1 ? ' is' : 's are'} missing`;
    overallIcon = AlertTriangle;
  }

  const OverallIcon = overallIcon;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Column Validation</h2>
        <p className="text-gray-600">
          Checking if your file has the expected columns. Missing columns will generate warnings but won't prevent upload.
        </p>
      </div>

      {/* Overall status */}
      <div
        className={`rounded-lg border-2 p-4 ${
          overallStatus === 'success'
            ? 'bg-green-50 border-green-300'
            : 'bg-amber-50 border-amber-300'
        }`}
      >
        <div className="flex items-start space-x-3">
          <OverallIcon
            className={`flex-shrink-0 ${
              overallStatus === 'success' ? 'text-green-600' : 'text-amber-600'
            }`}
            size={24}
          />
          <div className="flex-1">
            <h3
              className={`text-lg font-semibold ${
                overallStatus === 'success' ? 'text-green-900' : 'text-amber-900'
              }`}
            >
              {overallMessage}
            </h3>
            <div className="mt-2 grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-gray-600">Expected</p>
                <p
                  className={`text-xl font-bold ${
                    overallStatus === 'success' ? 'text-green-900' : 'text-amber-900'
                  }`}
                >
                  {expectedColumns.length}
                </p>
              </div>
              <div>
                <p className="text-gray-600">Detected</p>
                <p
                  className={`text-xl font-bold ${
                    overallStatus === 'success' ? 'text-green-900' : 'text-amber-900'
                  }`}
                >
                  {detectedColumns.length}
                </p>
              </div>
              <div>
                <p className="text-gray-600">Matching</p>
                <p
                  className={`text-xl font-bold ${
                    overallStatus === 'success' ? 'text-green-900' : 'text-amber-900'
                  }`}
                >
                  {matchingColumns.length}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Missing columns warning */}
      {hasMissingColumns && (
        <div className="bg-amber-50 border border-amber-300 rounded-lg p-4">
          <button
            onClick={() => setShowMissingColumns(!showMissingColumns)}
            className="w-full flex items-center justify-between text-left"
          >
            <div className="flex items-center space-x-3">
              <AlertTriangle className="text-amber-600 flex-shrink-0" size={20} />
              <div>
                <h3 className="text-sm font-semibold text-amber-900">
                  Missing Columns ({missingColumns.length})
                </h3>
                <p className="text-xs text-amber-700">
                  These columns were expected but not found in your file
                </p>
              </div>
            </div>
            {showMissingColumns ? (
              <ChevronUp className="text-amber-600" size={20} />
            ) : (
              <ChevronDown className="text-amber-600" size={20} />
            )}
          </button>

          {showMissingColumns && (
            <div className="mt-3 pl-8">
              <div className="max-h-60 overflow-y-auto">
                <ul className="space-y-1">
                  {missingColumns.map((col, index) => (
                    <li key={index} className="text-sm text-amber-800 flex items-center space-x-2">
                      <span className="w-2 h-2 bg-amber-400 rounded-full flex-shrink-0"></span>
                      <code className="bg-amber-100 px-2 py-0.5 rounded text-xs">{col}</code>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-3 pt-3 border-t border-amber-200">
                <p className="text-xs text-amber-700">
                  <strong>Note:</strong> The backend will handle missing columns appropriately. This upload can still proceed.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Extra columns info */}
      {hasExtraColumns && (
        <div className="bg-blue-50 border border-blue-300 rounded-lg p-4">
          <button
            onClick={() => setShowExtraColumns(!showExtraColumns)}
            className="w-full flex items-center justify-between text-left"
          >
            <div className="flex items-center space-x-3">
              <svg
                className="text-blue-600 flex-shrink-0"
                width="20"
                height="20"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                  clipRule="evenodd"
                />
              </svg>
              <div>
                <h3 className="text-sm font-semibold text-blue-900">
                  Extra Columns ({extraColumns.length})
                </h3>
                <p className="text-xs text-blue-700">
                  These columns are in your file but not in the expected list
                </p>
              </div>
            </div>
            {showExtraColumns ? (
              <ChevronUp className="text-blue-600" size={20} />
            ) : (
              <ChevronDown className="text-blue-600" size={20} />
            )}
          </button>

          {showExtraColumns && (
            <div className="mt-3 pl-8">
              <div className="max-h-60 overflow-y-auto">
                <ul className="space-y-1">
                  {extraColumns.map((col, index) => (
                    <li key={index} className="text-sm text-blue-800 flex items-center space-x-2">
                      <span className="w-2 h-2 bg-blue-400 rounded-full flex-shrink-0"></span>
                      <code className="bg-blue-100 px-2 py-0.5 rounded text-xs">{col}</code>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-3 pt-3 border-t border-blue-200">
                <p className="text-xs text-blue-700">
                  Extra columns will be ignored during processing. This is typically not a problem.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* All columns list (collapsible) */}
      <div className="bg-gray-50 border border-gray-300 rounded-lg p-4">
        <button
          onClick={() => setShowAllColumns(!showAllColumns)}
          className="w-full flex items-center justify-between text-left"
        >
          <div>
            <h3 className="text-sm font-semibold text-gray-900">
              All Expected Columns ({expectedColumns.length})
            </h3>
            <p className="text-xs text-gray-600">View complete list of expected columns</p>
          </div>
          {showAllColumns ? (
            <ChevronUp className="text-gray-600" size={20} />
          ) : (
            <ChevronDown className="text-gray-600" size={20} />
          )}
        </button>

        {showAllColumns && (
          <div className="mt-3 pt-3 border-t border-gray-300">
            <div className="max-h-96 overflow-y-auto">
              <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                {expectedColumns.map((col, index) => {
                  const isPresent = detectedNormalized.includes(normalizeColumn(col));
                  return (
                    <li
                      key={index}
                      className={`text-sm flex items-center space-x-2 p-2 rounded ${
                        isPresent ? 'bg-green-50' : 'bg-gray-100'
                      }`}
                    >
                      {isPresent ? (
                        <CheckCircle className="text-green-600 flex-shrink-0" size={16} />
                      ) : (
                        <XCircle className="text-gray-400 flex-shrink-0" size={16} />
                      )}
                      <code className="text-xs truncate" title={col}>
                        {col}
                      </code>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Important note */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-900">Column Validation Information</h3>
            <div className="mt-2 text-sm text-blue-700 space-y-1">
              <p>
                • <strong>This is a preliminary check.</strong> The backend will perform comprehensive validation.
              </p>
              <p>
                • <strong>You can proceed with missing columns.</strong> The backend will handle them appropriately.
              </p>
              <p>
                • <strong>Column matching is case-insensitive</strong> and ignores leading/trailing spaces.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ColumnValidation;

