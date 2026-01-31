import { useState, useRef } from 'react';
import { Upload, File, X, AlertCircle, FileSpreadsheet } from 'lucide-react';
import { validateFileClientSide, formatFileSize, DATA_TYPES } from '../../services/upload';

/**
 * FileUploader Component
 * Drag-and-drop file uploader with file validation
 * Supports CSV, XLS, XLSX files up to 500MB (varies by data type)
 */
const FileUploader = ({ dataType, onFileSelect, selectedFile, onClearFile }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState(null);
  const [validationWarnings, setValidationWarnings] = useState([]);
  const fileInputRef = useRef(null);

  // Handle file selection and validation
  const handleFileSelection = (file) => {
    if (!file) return;

    // Validate file (pass dataType for type-specific validation)
    const validation = validateFileClientSide(file, dataType);
    
    if (!validation.valid) {
      setValidationError(validation.errors[0]);
      setValidationWarnings([]);
      return;
    }

    // Clear errors and set warnings
    setValidationError(null);
    setValidationWarnings(validation.warnings);

    // Notify parent component
    onFileSelect(file);
  };

  // Handle drag events
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileSelection(files[0]);
    }
  };

  // Handle file input change
  const handleFileInputChange = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelection(files[0]);
    }
  };

  // Handle clear file
  const handleClearFile = () => {
    setValidationError(null);
    setValidationWarnings([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onClearFile();
  };

  // Handle click on drop zone
  const handleDropZoneClick = () => {
    fileInputRef.current?.click();
  };

  // Get file icon based on extension
  const getFileIcon = (fileName) => {
    const ext = fileName.toLowerCase().slice(fileName.lastIndexOf('.'));
    if (ext === '.csv') {
      return <File className="text-green-600" size={48} />;
    }
    return <FileSpreadsheet className="text-blue-600" size={48} />;
  };

  // Get file requirements based on data type
  const isExcelOnly = dataType === DATA_TYPES.ACTIVITY_PLANNING || 
                       dataType === DATA_TYPES.JOB_PLANNING ||
                       dataType === DATA_TYPES.EPR_OUTPATIENTS ||
                       dataType === DATA_TYPES.EPR_THEATRES;
  const requiresTwoTabs = dataType === DATA_TYPES.JOB_PLANNING;
  const isStub = dataType === DATA_TYPES.EPR_OUTPATIENTS; // Outpatients backend not fully implemented
  const acceptedFormats = isExcelOnly ? 'XLS, XLSX' : 'CSV, XLS, XLSX';
  const maxFileSize = isExcelOnly ? '50MB' : '500MB';
  const acceptAttribute = isExcelOnly ? '.xls,.xlsx' : '.csv,.xls,.xlsx';

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload File</h2>
        <p className="text-gray-600">
          Select or drag and drop your file. Accepted formats: {acceptedFormats} (max {maxFileSize})
        </p>
        {dataType === DATA_TYPES.ACTIVITY_PLANNING && (
          <p className="text-sm text-orange-600 mt-1">
            ⚠️ Activity Planning only accepts Excel files (.xls, .xlsx)
          </p>
        )}
        {isStub && (
          <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start">
              <svg className="w-5 h-5 text-blue-600 mr-2 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <div className="text-sm text-blue-800">
                <p className="font-semibold mb-1">Feature Coming Soon</p>
                <p>Outpatient data import is currently under development. You can upload files now, but they will not be processed until the backend implementation is complete.</p>
              </div>
            </div>
          </div>
        )}
        {requiresTwoTabs && (
          <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="flex items-start">
              <svg className="w-5 h-5 text-amber-600 mr-2 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <div className="text-sm text-amber-800">
                <p className="font-semibold mb-1">Excel file must contain 2 tabs:</p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li><strong>Tab 1:</strong> "Job plan data - I" (consultant summary)</li>
                  <li><strong>Tab 2:</strong> "Job plan data - II" (scheduled activities)</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* File selected view */}
      {selectedFile && !validationError ? (
        <div className="border-2 border-green-300 rounded-lg bg-green-50 p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                {getFileIcon(selectedFile.name)}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold text-gray-900 truncate">
                  {selectedFile.name}
                </h3>
                <div className="mt-2 space-y-1">
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Size:</span> {formatFileSize(selectedFile.size)}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Type:</span> {selectedFile.type || 'Unknown'}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Last Modified:</span>{' '}
                    {new Date(selectedFile.lastModified).toLocaleString()}
                  </p>
                </div>

                {/* Validation warnings */}
                {validationWarnings.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {validationWarnings.map((warning, index) => (
                      <div key={index} className="flex items-start space-x-2 text-amber-700">
                        <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                        <p className="text-sm">{warning}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Remove button */}
            <button
              onClick={handleClearFile}
              className="flex-shrink-0 p-2 text-gray-400 hover:text-red-600 transition-colors"
              title="Remove file"
            >
              <X size={24} />
            </button>
          </div>

          {/* Success message */}
          <div className="mt-4 flex items-center space-x-2 text-green-700">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            <p className="text-sm font-medium">File ready for upload</p>
          </div>
        </div>
      ) : (
        <>
          {/* Drop zone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={handleDropZoneClick}
            className={`
              relative border-2 border-dashed rounded-lg p-12 text-center cursor-pointer
              transition-all duration-200
              ${
                isDragging
                  ? 'border-blue-500 bg-blue-50 scale-105'
                  : 'border-gray-300 bg-gray-50 hover:border-blue-400 hover:bg-blue-50'
              }
            `}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept={acceptAttribute}
              onChange={handleFileInputChange}
              className="hidden"
            />

            <div className="space-y-4">
              {/* Upload icon */}
              <div className="flex justify-center">
                <div
                  className={`
                  p-4 rounded-full
                  ${isDragging ? 'bg-blue-100' : 'bg-gray-200'}
                `}
                >
                  <Upload
                    size={48}
                    className={isDragging ? 'text-blue-600' : 'text-gray-400'}
                  />
                </div>
              </div>

              {/* Instructions */}
              <div>
                <p className="text-lg font-medium text-gray-900">
                  {isDragging ? 'Drop your file here' : 'Drag and drop your file here'}
                </p>
                <p className="mt-1 text-sm text-gray-500">or click to browse</p>
              </div>

              {/* File requirements */}
              <div className="text-xs text-gray-500 space-y-1">
                <p>Accepted formats: {acceptedFormats}</p>
                <p>Maximum file size: {maxFileSize}</p>
              </div>
            </div>
          </div>

          {/* Validation error */}
          {validationError && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-4">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <AlertCircle className="text-red-600" size={20} />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-red-900">File validation error</h3>
                  <p className="mt-1 text-sm text-red-700">{validationError}</p>
                  <button
                    onClick={() => setValidationError(null)}
                    className="mt-3 text-sm font-medium text-red-600 hover:text-red-800"
                  >
                    Try again
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Help text */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h4 className="text-sm font-medium text-gray-900 mb-2">File Upload Tips</h4>
        <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
          {requiresTwoTabs ? (
            <>
              <li>Excel file must have exactly 2 tabs with the correct names</li>
              <li>Tab 1 should contain consultant summary data</li>
              <li>Tab 2 should contain scheduled activities data</li>
              <li>Keep this window open while the upload is in progress</li>
            </>
          ) : (
            <>
              <li>Ensure your file has the correct column headers for the selected data type</li>
              <li>Remove any header rows or summary sections from your file</li>
              <li>Large files (100MB+) may take several minutes to upload and process</li>
              <li>Keep this window open while the upload is in progress</li>
            </>
          )}
        </ul>
      </div>
    </div>
  );
};

export default FileUploader;

