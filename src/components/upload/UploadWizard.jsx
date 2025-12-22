import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import DataTypeSelector from './DataTypeSelector';
import FileUploader from './FileUploader';
import DataPreview from './DataPreview';
import ColumnValidation from './ColumnValidation';
import UploadProgress from './UploadProgress';
import UploadSuccess from './UploadSuccess';
import UploadError from './UploadError';
import { useUploadFile } from '../../hooks/useUpload';
import { useNavigate } from 'react-router-dom';

/**
 * UploadWizard Component
 * Multi-step wizard for uploading data files
 * Steps: 1. Select Type -> 2. Upload File -> 3. Preview -> 4. Validate -> 5. Confirm -> 6. Upload -> 7. Success/Error
 */
const UploadWizard = () => {
  const navigate = useNavigate();
  
  // Wizard state
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedDataType, setSelectedDataType] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [parsedData, setParsedData] = useState(null);
  const [uploadResult, setUploadResult] = useState(null);

  // Upload mutation
  const uploadMutation = useUploadFile(selectedDataType, {
    onSuccess: (data) => {
      setUploadResult(data);
      setCurrentStep(7); // Move to success step
    },
    onError: () => {
      setCurrentStep(8); // Move to error step
    },
  });

  // Step configuration
  const steps = [
    { number: 1, label: 'Select Type', canSkip: false },
    { number: 2, label: 'Upload File', canSkip: false },
    { number: 3, label: 'Preview Data', canSkip: false },
    { number: 4, label: 'Validate Columns', canSkip: false },
    { number: 5, label: 'Confirm', canSkip: false },
  ];

  // Check if current step is complete
  const isStepComplete = (step) => {
    switch (step) {
      case 1:
        return selectedDataType !== null;
      case 2:
        return selectedFile !== null;
      case 3:
        return parsedData !== null;
      case 4:
        return parsedData !== null;
      case 5:
        return true; // Confirmation step is always "complete" once reached
      default:
        return false;
    }
  };

  // Handle navigation
  const goToNextStep = () => {
    if (currentStep < 5 && isStepComplete(currentStep)) {
      setCurrentStep(currentStep + 1);
    } else if (currentStep === 5) {
      // Trigger upload
      handleUpload();
    }
  };

  const goToPreviousStep = () => {
    if (currentStep > 1 && currentStep <= 5) {
      setCurrentStep(currentStep - 1);
    }
  };

  const goToStep = (step) => {
    // Only allow going back to previous completed steps
    if (step < currentStep && step >= 1) {
      setCurrentStep(step);
    }
  };

  // Handle selections
  const handleDataTypeSelect = (dataType) => {
    setSelectedDataType(dataType);
  };

  const handleFileSelect = (file) => {
    setSelectedFile(file);
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setParsedData(null);
    if (currentStep > 2) {
      setCurrentStep(2);
    }
  };

  const handleDataParsed = (data) => {
    setParsedData(data);
  };

  // Handle upload
  const handleUpload = () => {
    if (!selectedFile || !selectedDataType) return;

    setCurrentStep(6); // Move to upload progress step
    uploadMutation.mutate({
      file: selectedFile,
      replaceExisting: false,
    });
  };

  // Handle post-upload actions
  const handleUploadAnother = () => {
    // Reset wizard
    setCurrentStep(1);
    setSelectedDataType(null);
    setSelectedFile(null);
    setParsedData(null);
    setUploadResult(null);
  };

  const handleGoToDashboard = () => {
    navigate('/dashboard');
  };

  const handleRetryUpload = () => {
    setCurrentStep(5); // Go back to confirmation step
  };

  const handleStartOver = () => {
    handleUploadAnother();
  };

  // Render step content
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <DataTypeSelector
            selectedType={selectedDataType}
            onSelect={handleDataTypeSelect}
          />
        );

      case 2:
        return (
          <FileUploader
            dataType={selectedDataType}
            onFileSelect={handleFileSelect}
            selectedFile={selectedFile}
            onClearFile={handleClearFile}
          />
        );

      case 3:
        return (
          <DataPreview
            file={selectedFile}
            onDataParsed={handleDataParsed}
          />
        );

      case 4:
        return (
          <ColumnValidation
            dataType={selectedDataType}
            detectedColumns={parsedData?.headers || []}
          />
        );

      case 5:
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Confirm Upload</h2>
              <p className="text-gray-600">
                Please review the information below and confirm you want to upload this data.
              </p>
            </div>

            {/* Summary card */}
            <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-6 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-blue-900">Upload Summary</h3>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-blue-600 font-medium">Data Type</p>
                  <p className="text-gray-900 mt-1">
                    {selectedDataType?.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-blue-600 font-medium">File Name</p>
                  <p className="text-gray-900 mt-1 truncate">{selectedFile?.name}</p>
                </div>
                <div>
                  <p className="text-sm text-blue-600 font-medium">Total Rows</p>
                  <p className="text-gray-900 mt-1">{parsedData?.totalRows?.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-blue-600 font-medium">Total Columns</p>
                  <p className="text-gray-900 mt-1">{parsedData?.totalColumns}</p>
                </div>
              </div>
            </div>

            {/* Important notes */}
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <h4 className="text-sm font-semibold text-amber-900 mb-2">Important Notes</h4>
              <ul className="text-sm text-amber-800 space-y-1 list-disc list-inside">
                <li>This upload will add new data to your system</li>
                <li>The upload may take several minutes for large files</li>
                <li>Please don't close this window during the upload</li>
                <li>You can view the upload status and any errors after completion</li>
              </ul>
            </div>
          </div>
        );

      case 6:
        return (
          <UploadProgress
            isUploading={uploadMutation.isPending}
            statusMessage="Uploading and processing your file..."
          />
        );

      case 7:
        return (
          <UploadSuccess
            uploadData={uploadResult}
            onUploadAnother={handleUploadAnother}
            onGoToDashboard={handleGoToDashboard}
          />
        );

      case 8:
        return (
          <UploadError
            error={uploadMutation.error}
            onRetry={handleRetryUpload}
            onStartOver={handleStartOver}
          />
        );

      default:
        return null;
    }
  };

  // Show step indicator only for steps 1-5
  const showStepIndicator = currentStep >= 1 && currentStep <= 5;

  return (
    <div className="max-w-6xl mx-auto">
      {/* Step indicator */}
      {showStepIndicator && (
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.number} className="flex items-center flex-1">
                {/* Step circle */}
                <button
                  onClick={() => goToStep(step.number)}
                  disabled={step.number >= currentStep}
                  className={`
                    relative flex items-center justify-center w-10 h-10 rounded-full font-semibold text-sm
                    transition-all duration-200
                    ${
                      step.number === currentStep
                        ? 'bg-blue-600 text-white scale-110 shadow-lg'
                        : step.number < currentStep
                        ? 'bg-green-500 text-white hover:bg-green-600 cursor-pointer'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }
                  `}
                >
                  {step.number < currentStep ? (
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  ) : (
                    step.number
                  )}
                </button>

                {/* Step label */}
                <span
                  className={`
                    ml-2 text-sm font-medium
                    ${
                      step.number === currentStep
                        ? 'text-blue-900'
                        : step.number < currentStep
                        ? 'text-green-700'
                        : 'text-gray-500'
                    }
                  `}
                >
                  {step.label}
                </span>

                {/* Connector line */}
                {index < steps.length - 1 && (
                  <div
                    className={`
                      flex-1 h-1 mx-4 rounded transition-all duration-200
                      ${step.number < currentStep ? 'bg-green-500' : 'bg-gray-300'}
                    `}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step content */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
        {renderStepContent()}
      </div>

      {/* Navigation buttons (only for steps 1-5) */}
      {showStepIndicator && (
        <div className="mt-6 flex items-center justify-between">
          <button
            onClick={goToPreviousStep}
            disabled={currentStep === 1}
            className={`
              flex items-center space-x-2 px-6 py-3 rounded-lg font-semibold transition-colors
              ${
                currentStep === 1
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-white text-gray-700 border-2 border-gray-300 hover:bg-gray-50'
              }
            `}
          >
            <ChevronLeft size={20} />
            <span>Back</span>
          </button>

          <button
            onClick={goToNextStep}
            disabled={!isStepComplete(currentStep)}
            className={`
              flex items-center space-x-2 px-6 py-3 rounded-lg font-semibold transition-colors
              ${
                !isStepComplete(currentStep)
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : currentStep === 5
                  ? 'bg-green-600 text-white hover:bg-green-700 shadow-lg'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }
            `}
          >
            <span>{currentStep === 5 ? 'Upload Data' : 'Next'}</span>
            {currentStep < 5 && <ChevronRight size={20} />}
          </button>
        </div>
      )}
    </div>
  );
};

export default UploadWizard;

