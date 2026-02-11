import { useState } from 'react';
import { X, Save } from 'lucide-react';
import TargetInput from './TargetInput';

/**
 * EditTargetsModal - modal for editing specialty targets
 * 
 * @param {Object} props
 * @param {Object} props.specialty - Specialty object
 * @param {Object} props.trustDefaults - Trust default targets
 * @param {Function} props.onClose - Close handler
 * @param {Function} props.onSave - Save handler
 * @param {boolean} props.isLoading - Loading state
 */
const EditTargetsModal = ({ specialty, trustDefaults, onClose, onSave, isLoading }) => {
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
            <p className="text-sm text-blue-900 mb-2">
              <strong>How targets work:</strong>
            </p>
            <ul className="text-sm text-blue-800 space-y-1 ml-4 list-disc">
              <li>Set specialty-specific targets to override trust defaults</li>
              <li>Leave fields empty to inherit from trust defaults</li>
              <li>Click the reset icon to revert a field to trust default</li>
              {trustDefaults && (
                <li className="font-medium">Trust defaults are shown below each field</li>
              )}
            </ul>
          </div>

          {/* Outpatient Targets */}
          <div className="mb-8">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Outpatient Targets</h4>
            <div className="space-y-4">
              <TargetInput
                label="Patients Per Clinic"
                helpText="(e.g., 9.5)"
                value={outpatientTargets.patientsPerClinic}
                onChange={(val) => setOutpatientTargets({ ...outpatientTargets, patientsPerClinic: val })}
                trustDefault={trustDefaults?.outpatient_targets?.patients_per_clinic}
              />

              <TargetInput
                label="First:Follow-up Ratio"
                helpText="(as decimal, e.g., 0.33 for 3:7)"
                value={outpatientTargets.firstFollowRatio}
                onChange={(val) => setOutpatientTargets({ ...outpatientTargets, firstFollowRatio: val })}
                trustDefault={trustDefaults?.outpatient_targets?.first_follow_ratio}
                step="0.01"
                min="0"
                max="1"
              />

              <TargetInput
                label="DNA Rate Target"
                helpText="(percentage, e.g., 5.0 for 5%)"
                value={outpatientTargets.dnaRate}
                onChange={(val) => setOutpatientTargets({ ...outpatientTargets, dnaRate: val })}
                trustDefault={trustDefaults?.outpatient_targets?.dna_rate}
                min="0"
                max="100"
              />

              <TargetInput
                label="HIC Rate Target"
                helpText="(percentage, e.g., 10.0 for 10%)"
                value={outpatientTargets.hicRate}
                onChange={(val) => setOutpatientTargets({ ...outpatientTargets, hicRate: val })}
                trustDefault={trustDefaults?.outpatient_targets?.hic_rate}
                min="0"
                max="100"
              />

              <TargetInput
                label="PIC Rate Target"
                helpText="(percentage, e.g., 15.0 for 15%)"
                value={outpatientTargets.picRate}
                onChange={(val) => setOutpatientTargets({ ...outpatientTargets, picRate: val })}
                trustDefault={trustDefaults?.outpatient_targets?.pic_rate}
                min="0"
                max="100"
              />
            </div>
          </div>

          {/* Theatre Targets */}
          <div className="mb-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Theatre Targets</h4>
            <div className="space-y-4">
              <TargetInput
                label="Patients Per Session"
                helpText="(e.g., 3.8)"
                value={theatreTargets.patientsPerSession}
                onChange={(val) => setTheatreTargets({ ...theatreTargets, patientsPerSession: val })}
                trustDefault={trustDefaults?.theatre_targets?.patients_per_session}
              />

              <TargetInput
                label="Touchtime Utilization"
                helpText="(percentage, e.g., 85)"
                value={theatreTargets.touchtimeUtil}
                onChange={(val) => setTheatreTargets({ ...theatreTargets, touchtimeUtil: val })}
                trustDefault={trustDefaults?.theatre_targets?.touchtime_util}
                min="0"
                max="100"
              />

              <TargetInput
                label="Cancellation Rate Target"
                helpText="(percentage, e.g., 3.0 for 3%)"
                value={theatreTargets.cancellationRate}
                onChange={(val) => setTheatreTargets({ ...theatreTargets, cancellationRate: val })}
                trustDefault={trustDefaults?.theatre_targets?.cancellation_rate}
                min="0"
                max="100"
              />

              <TargetInput
                label="Late Start Rate Target"
                helpText="(percentage, e.g., 5.0 for 5%)"
                value={theatreTargets.lateStart}
                onChange={(val) => setTheatreTargets({ ...theatreTargets, lateStart: val })}
                trustDefault={trustDefaults?.theatre_targets?.late_start}
                min="0"
                max="100"
              />

              <TargetInput
                label="Early Finish Rate Target"
                helpText="(percentage, e.g., 8.0 for 8%)"
                value={theatreTargets.earlyFinish}
                onChange={(val) => setTheatreTargets({ ...theatreTargets, earlyFinish: val })}
                trustDefault={trustDefaults?.theatre_targets?.early_finish}
                min="0"
                max="100"
              />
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
