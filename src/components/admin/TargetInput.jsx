import { RotateCcw } from 'lucide-react';

/**
 * TargetInput - reusable input field for target values with trust default display
 * 
 * @param {Object} props
 * @param {string} props.label - Field label
 * @param {string} props.helpText - Help text (e.g., "(e.g., 9.5)")
 * @param {string|number} props.value - Current value
 * @param {Function} props.onChange - Change handler
 * @param {number} props.trustDefault - Trust default value
 * @param {string} props.type - Input type (default: "number")
 * @param {string} props.step - Step value for number inputs
 * @param {string} props.min - Min value
 * @param {string} props.max - Max value
 * @param {string} props.placeholder - Placeholder text
 */
const TargetInput = ({
  label,
  helpText,
  value,
  onChange,
  trustDefault,
  type = 'number',
  step = '0.1',
  min,
  max,
  placeholder = 'Enter target value',
}) => {
  const handleReset = () => {
    onChange(''); // Clear to inherit from trust
  };

  // Show preview for first:follow ratio
  const showRatioPreview = label.includes('Ratio') && value;
  let ratioPreview = '';
  if (showRatioPreview) {
    const val = parseFloat(value);
    if (!isNaN(val)) {
      const firstPct = Math.round(val * 10);
      const followPct = 10 - firstPct;
      ratioPreview = `Preview: ${firstPct}:${followPct}`;
    }
  }

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
        {helpText && <span className="text-gray-500 font-normal ml-2">{helpText}</span>}
      </label>
      <div className="flex gap-2">
        <input
          type={type}
          step={step}
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder={
            trustDefault !== null && trustDefault !== undefined
              ? `Trust default: ${trustDefault}${label.includes('Rate') || label.includes('Util') ? '%' : ''}`
              : placeholder
          }
        />
        {trustDefault !== null && trustDefault !== undefined && (
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
            title="Reset to trust default"
          >
            <RotateCcw size={18} />
          </button>
        )}
      </div>
      {showRatioPreview && (
        <p className="text-xs text-gray-500 mt-1">{ratioPreview}</p>
      )}
      {trustDefault !== null && trustDefault !== undefined && (
        <p className="text-xs text-gray-500 mt-1">
          Trust default: {trustDefault}
          {label.includes('Ratio') && ` (${Math.round(trustDefault * 10)}:${10 - Math.round(trustDefault * 10)})`}
          {(label.includes('Rate') || label.includes('Util') || label.includes('Cancellation')) && '%'}
        </p>
      )}
    </div>
  );
};

export default TargetInput;
