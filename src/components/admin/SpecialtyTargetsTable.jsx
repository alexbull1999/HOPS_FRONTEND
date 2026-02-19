import { Edit2, Activity, Eye, PersonStanding, Target } from 'lucide-react';

/**
 * Get the appropriate icon for a specialty
 */
const getSpecialtyIcon = (specialtyName) => {
  const name = specialtyName.toLowerCase();
  
  if (name.includes('ophthal') || name.includes('eye')) {
    return <Eye className="text-primary-600" size={20} />;
  }
  if (name.includes('ortho') || name.includes('orthop')) {
    return <PersonStanding className="text-primary-600" size={20} />;
  }
  if (name.includes('cardio')) {
    return <Activity className="text-primary-600" size={20} />;
  }
  
  return <Activity className="text-primary-600" size={20} />;
};

/**
 * SpecialtyTargetsTable - displays specialties with their current targets
 * 
 * @param {Object} props
 * @param {Array} props.specialties - Array of specialty objects with targets
 * @param {Function} props.onEdit - Handler when edit button is clicked
 * @param {boolean} props.isLoading - Loading state
 */
const SpecialtyTargetsTable = ({ specialties, onEdit, isLoading }) => {
  if (isLoading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
        <div className="animate-pulse">Loading specialties...</div>
      </div>
    );
  }

  if (!specialties || specialties.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
        <Target className="mx-auto h-12 w-12 text-gray-400 mb-3" />
        <p className="text-gray-600 mb-2">No specialties found</p>
        <p className="text-sm text-gray-500">Upload data to see specialties</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Specialty
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Consultants
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Outpatient Targets
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Theatre Targets
              </th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {specialties.map((specialty) => (
              <tr key={specialty.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center">
                      {getSpecialtyIcon(specialty.name)}
                    </div>
                    <span className="text-sm font-medium text-gray-900">
                      {specialty.name}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                  {specialty.consultantCount || 0} consultants
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {specialty.outpatientTargets ? (
                    <div className="space-y-1">
                      <div>Patients Per: {specialty.outpatientTargets.patientsPerClinic || 'Not set'}</div>
                      <div>First:Follow: {specialty.outpatientTargets.firstFollowRatio 
                        ? `${Math.round(specialty.outpatientTargets.firstFollowRatio * 10)}:${10 - Math.round(specialty.outpatientTargets.firstFollowRatio * 10)}` 
                        : 'Not set'}</div>
                      <div>DNA Rate: {specialty.outpatientTargets.dnaRate ? `${specialty.outpatientTargets.dnaRate}%` : 'Not set'}</div>
                      <div>HIC Rate: {specialty.outpatientTargets.hicRate ? `${specialty.outpatientTargets.hicRate}%` : 'Not set'}</div>
                      <div>PIC Rate: {specialty.outpatientTargets.picRate ? `${specialty.outpatientTargets.picRate}%` : 'Not set'}</div>
                    </div>
                  ) : (
                    <span className="text-gray-400 italic">No targets set</span>
                  )}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {specialty.theatreTargets ? (
                    <div className="space-y-1">
                      <div>Patients Per: {specialty.theatreTargets.patientsPerSession || 'Not set'}</div>
                      <div>Touchtime: {specialty.theatreTargets.touchtimeUtil ? `${specialty.theatreTargets.touchtimeUtil}%` : 'Not set'}</div>
                      <div>Cancellation: {specialty.theatreTargets.cancellationRate ? `${specialty.theatreTargets.cancellationRate}%` : 'Not set'}</div>
                      <div>Late Start: {specialty.theatreTargets.lateStart != null ? `${specialty.theatreTargets.lateStart} mins` : 'Not set'}</div>
                      <div>Early Finish: {specialty.theatreTargets.earlyFinish != null ? `${specialty.theatreTargets.earlyFinish} mins` : 'Not set'}</div>
                    </div>
                  ) : (
                    <span className="text-gray-400 italic">No targets set</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <button
                    onClick={() => onEdit(specialty)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded transition-colors"
                    title="Edit targets"
                  >
                    <Edit2 size={14} />
                    Edit Targets
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SpecialtyTargetsTable;
