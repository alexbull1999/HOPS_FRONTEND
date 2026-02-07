import { useState } from 'react';
import { X, Save } from 'lucide-react';

/**
 * EditTargetsModal - modal for editing specialty targets
 * 
 * @param {Object} props
 * @param {Object} props.specialty - Specialty object
 * @param {Function} props.onClose - Close handler
 * @param {Function} props.onSave - Save handler
 * @param {boolean} props.isLoading - Loading state
 */
const EditTargetsModal = ({ specialty, onClose, onSave, isLoading }) => {
  const [outpatientTargets, setOutpatientTargets] = useState({
    patientsPerClinic: specialty.outpatientTargets?.patientsPerClinic || '',
    firstFollowRatio: specialty.outpatientTargets?.firstFollowRatio || '',
    dnaRate: specialty.outpatientTargets?.dnaRate || '',
    hicRate: specialty.outpatientTargets?.hicRate || '',
    picRate: specialty.outpatientTargets?.picRate || '',
  });

  const [theatreTargets, setTheatreTargets] = useState({
    patientsPerSession: specialty.theatreTargets?.patientsPerSession || '',
    touchtimeUtil: specialty.theatreTargets?.touchtimeUtil || '',
    cancellationRate: specialty.theatreTargets?.cancellationRate || '',
    lateStart: specialty.theatreTargets?.lateStart || '',
    earlyFinish: specialty.theatreTargets?.earlyFinish || '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Convert string inputs to numbers
    const data = {
      outpatientTargets: {
        patientsPerClinic: outpatientTargets.patientsPerClinic ? parseFloat(outpatientTargets.patientsPerClinic) : null,
        firstFollowRatio: outpatientTargets.firstFollowRatio ? parseFloat(outpatientTargets.firstFollowRatio) : null,
        dnaRate: outpatientTargets.dnaRate ? parseFloat(outpatientTargets.dnaRate) : null,
        hicRate: outpatientTargets.hicRate ? parseFloat(outpatientTargets.hicRate) : null,
        picRate: outpatientTargets.picRate ? parseFloat(outpatientTargets.picRate) : null,
      },
      theatreTargets: {
        patientsPerSession: theatreTargets.patientsPerSession ? parseFloat(theatreTargets.patientsPerSession) : null,
        touchtimeUtil: theatreTargets.touchtimeUtil ? parseFloat(theatreTargets.touchtimeUtil) : null,
        cancellationRate: theatreTargets.cancellationRate ? parseFloat(theatreTargets.cancellationRate) : null,
        lateStart: theatreTargets.lateStart ? parseFloat(theatreTargets.lateStart) : null,
        earlyFinish: theatreTargets.earlyFinish ? parseFloat(theatreTargets.earlyFinish) : null,
      }
    };
    
    onSave(data);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white z-10">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Edit Targets</h3>
            <p className="text-sm text-gray-600 mt-1">{specialty.name}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={isLoading}
          >
            <X size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-blue-900">
              Set target values for key metrics. Leave blank to keep existing values or remove targets.
            </p>
          </div>

          {/* Outpatient Targets */}
          <div className="mb-8">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Outpatient Targets</h4>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Patients Per Clinic
                  <span className="text-gray-500 font-normal ml-2">(e.g., 9.5)</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={outpatientTargets.patientsPerClinic}
                  onChange={(e) => setOutpatientTargets({
                    ...outpatientTargets,
                    patientsPerClinic: e.target.value
                  })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter target value"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  First:Follow-up Ratio
                  <span className="text-gray-500 font-normal ml-2">(as decimal, e.g., 0.33 for 3:7)</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="1"
                  value={outpatientTargets.firstFollowRatio}
                  onChange={(e) => setOutpatientTargets({
                    ...outpatientTargets,
                    firstFollowRatio: e.target.value
                  })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter ratio as decimal (0-1)"
                />
                {outpatientTargets.firstFollowRatio && (
                  <p className="text-xs text-gray-500 mt-1">
                    Preview: {Math.round(parseFloat(outpatientTargets.firstFollowRatio) * 10)}:
                    {10 - Math.round(parseFloat(outpatientTargets.firstFollowRatio) * 10)}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  DNA Rate Target
                  <span className="text-gray-500 font-normal ml-2">(percentage, e.g., 5.0 for 5%)</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={outpatientTargets.dnaRate}
                  onChange={(e) => setOutpatientTargets({
                    ...outpatientTargets,
                    dnaRate: e.target.value
                  })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter target percentage"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  HIC Rate Target
                  <span className="text-gray-500 font-normal ml-2">(percentage, e.g., 10.0 for 10%)</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={outpatientTargets.hicRate}
                  onChange={(e) => setOutpatientTargets({
                    ...outpatientTargets,
                    hicRate: e.target.value
                  })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter target percentage"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  PIC Rate Target
                  <span className="text-gray-500 font-normal ml-2">(percentage, e.g., 15.0 for 15%)</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={outpatientTargets.picRate}
                  onChange={(e) => setOutpatientTargets({
                    ...outpatientTargets,
                    picRate: e.target.value
                  })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter target percentage"
                />
              </div>
            </div>
          </div>

          {/* Theatre Targets */}
          <div className="mb-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Theatre Targets</h4>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Patients Per Session
                  <span className="text-gray-500 font-normal ml-2">(e.g., 3.8)</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={theatreTargets.patientsPerSession}
                  onChange={(e) => setTheatreTargets({
                    ...theatreTargets,
                    patientsPerSession: e.target.value
                  })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter target value"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Touchtime Utilization
                  <span className="text-gray-500 font-normal ml-2">(percentage, e.g., 85)</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={theatreTargets.touchtimeUtil}
                  onChange={(e) => setTheatreTargets({
                    ...theatreTargets,
                    touchtimeUtil: e.target.value
                  })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter percentage"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cancellation Rate Target
                  <span className="text-gray-500 font-normal ml-2">(percentage, e.g., 3.0 for 3%)</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={theatreTargets.cancellationRate}
                  onChange={(e) => setTheatreTargets({
                    ...theatreTargets,
                    cancellationRate: e.target.value
                  })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter target percentage"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Late Start Target
                  <span className="text-gray-500 font-normal ml-2">(percentage, e.g., 5.0 for 5%)</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={theatreTargets.lateStart}
                  onChange={(e) => setTheatreTargets({
                    ...theatreTargets,
                    lateStart: e.target.value
                  })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter target percentage"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Early Finish Target
                  <span className="text-gray-500 font-normal ml-2">(percentage, e.g., 8.0 for 8%)</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={theatreTargets.earlyFinish}
                  onChange={(e) => setTheatreTargets({
                    ...theatreTargets,
                    earlyFinish: e.target.value
                  })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter target percentage"
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              <Save size={18} />
              {isLoading ? 'Saving...' : 'Save Targets'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditTargetsModal;
