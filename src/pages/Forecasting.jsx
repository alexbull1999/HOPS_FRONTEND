import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, AlertCircle, BarChart3 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useForecastingData, useCreateScenario, useUpdateScenario, useDeleteScenario, useDuplicateScenario } from '../hooks/useForecastData';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import ScenarioCard from '../components/forecasting/ScenarioCard';
import ScenarioEditor from '../components/forecasting/ScenarioEditor';
import ProjectionView from '../components/forecasting/ProjectionView';
import ComparisonView from '../components/forecasting/ComparisonView';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';

export default function Forecasting() {
  const { selectedTrustId } = useAuth();
  const navigate = useNavigate();

  // View state
  const [serviceType, setServiceType] = useState('outpatients');
  const [viewMode, setViewMode] = useState('single'); // 'single' or 'comparison'
  const [activeScenarioId, setActiveScenarioId] = useState(null);
  const [selectedScenarioIds, setSelectedScenarioIds] = useState([]);
  
  // Editor state
  const [editingScenario, setEditingScenario] = useState(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [specialtyFilter, setSpecialtyFilter] = useState(null);

  // Fetch data
  const { baseline, scenarios, isLoading, isError, error } = useForecastingData(serviceType);

  // Mutations
  const createMutation = useCreateScenario();
  const updateMutation = useUpdateScenario();
  const deleteMutation = useDeleteScenario();
  const duplicateMutation = useDuplicateScenario();

  // Filter scenarios by service type (memoized to prevent unnecessary re-renders)
  const filteredScenarios = useMemo(() => {
    return scenarios?.filter(s => s.serviceType === serviceType) || [];
  }, [scenarios, serviceType]);

  // Set initial active scenario when scenarios load
  useEffect(() => {
    if (!activeScenarioId && filteredScenarios.length > 0) {
      setActiveScenarioId(filteredScenarios[0].id);
    }
  }, [activeScenarioId, filteredScenarios]);

  // Auto-select first scenario for comparison when switching to comparison mode
  useEffect(() => {
    if (viewMode === 'comparison' && selectedScenarioIds.length === 0 && filteredScenarios.length > 0) {
      setSelectedScenarioIds([filteredScenarios[0].id]);
    }
  }, [viewMode, selectedScenarioIds.length, filteredScenarios]);

  // Get active scenario object
  const activeScenario = filteredScenarios.find(s => s.id === activeScenarioId);

  // Handlers
  const handleCreateNew = () => {
    setIsCreatingNew(true);
    setEditingScenario(null);
  };

  const handleEdit = (scenarioId) => {
    const scenario = filteredScenarios.find(s => s.id === scenarioId);
    setEditingScenario(scenario);
    setIsCreatingNew(false);
  };

  const handleSave = async (scenarioData) => {
    try {
      if (isCreatingNew) {
        const newScenario = await createMutation.mutateAsync({
          ...scenarioData,
          trustId: selectedTrustId,
          serviceType
        });
        setActiveScenarioId(newScenario.id);
      } else if (editingScenario) {
        await updateMutation.mutateAsync({
          scenarioId: editingScenario.id,
          updates: scenarioData
        });
      }
      setEditingScenario(null);
      setIsCreatingNew(false);
    } catch (err) {
      console.error('Failed to save scenario:', err);
    }
  };

  const handleDelete = async (scenarioId) => {
    if (!confirm('Are you sure you want to delete this scenario?')) return;
    
    try {
      await deleteMutation.mutateAsync(scenarioId);
      
      // If deleted scenario was active, switch to first available
      if (scenarioId === activeScenarioId) {
        const remaining = filteredScenarios.filter(s => s.id !== scenarioId);
        if (remaining.length > 0) {
          setActiveScenarioId(remaining[0].id);
        }
      }

      // Remove from comparison selection
      setSelectedScenarioIds(prev => prev.filter(id => id !== scenarioId));
    } catch (err) {
      console.error('Failed to delete scenario:', err);
    }
  };

  const handleDuplicate = async (scenarioId) => {
    const scenario = filteredScenarios.find(s => s.id === scenarioId);
    const newName = `${scenario.name} (Copy)`;
    
    try {
      const duplicated = await duplicateMutation.mutateAsync({ scenarioId, name: newName });
      setActiveScenarioId(duplicated.id);
    } catch (err) {
      console.error('Failed to duplicate scenario:', err);
    }
  };

  const handleServiceTypeChange = (newServiceType) => {
    setServiceType(newServiceType);
    setActiveScenarioId(null); // Reset active scenario
    setSelectedScenarioIds([]);
    setSpecialtyFilter(null);
  };

  // Wait for trust to be selected
  if (!selectedTrustId) {
    return (
      <main className="min-h-screen bg-gray-50">
        <DashboardHeader 
          activeTab={serviceType}
          onTabChange={handleServiceTypeChange}
        />
        <div className="flex flex-col items-center justify-center py-20">
          <LoadingSpinner size="large" />
          <p className="text-gray-600 mt-4">Loading trust data...</p>
        </div>
      </main>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <main className="min-h-screen bg-gray-50">
        <DashboardHeader 
          activeTab={serviceType}
          onTabChange={handleServiceTypeChange}
        />
        <div className="flex items-center justify-center py-20">
          <LoadingSpinner size="large" />
        </div>
      </main>
    );
  }

  // Error state
  if (isError) {
    return (
      <main className="min-h-screen bg-gray-50">
        <DashboardHeader 
          activeTab={serviceType}
          onTabChange={handleServiceTypeChange}
        />
        <div className="max-w-7xl mx-auto px-6 py-10">
          <ErrorMessage 
            title="Failed to load forecasting data"
            message={error?.message || 'Unable to load baseline data and scenarios'}
          />
        </div>
      </main>
    );
  }

  // No baseline data
  if (!baseline && !isLoading && !isError) {
    return (
      <main className="min-h-screen bg-gray-50">
        <DashboardHeader 
          activeTab={serviceType}
          onTabChange={handleServiceTypeChange}
        />

        <div className="max-w-7xl mx-auto px-6 py-10">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="text-yellow-600 flex-shrink-0 mt-0.5" size={24} />
              <div>
                <h3 className="text-lg font-semibold text-yellow-900 mb-2">No Baseline Data Available</h3>
                <p className="text-yellow-800 mb-4">
                  Forecasting requires baseline data from Activity Plans and Job Plans. 
                  Please upload your data first to use this feature.
                </p>
                <div className="text-xs text-yellow-700 bg-yellow-100 rounded p-2 mb-4">
                  <strong>Debug info:</strong> API call succeeded but returned no data. 
                  Check console for details.
                </div>
                <button
                  onClick={() => navigate('/upload')}
                  className="px-4 py-2 bg-yellow-600 text-white rounded-lg font-medium hover:bg-yellow-700 transition-colors"
                >
                  Go to Upload
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Modals */}
      {(editingScenario || isCreatingNew) && (
        <ScenarioEditor
          scenario={editingScenario}
          baselineData={baseline}
          serviceType={serviceType}
          onSave={handleSave}
          onCancel={() => {
            setEditingScenario(null);
            setIsCreatingNew(false);
          }}
          isNew={isCreatingNew}
        />
      )}

      {/* Main Navigation Header */}
      <DashboardHeader 
        activeTab={serviceType}
        onTabChange={handleServiceTypeChange}
      />

      {/* Forecasting-specific header */}
      <div className="bg-white border-b border-gray-200 sticky top-16 z-10">
        <div className="max-w-7xl mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <BarChart3 className="text-white" size={18} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">Demand Forecasting</h2>
                <p className="text-xs text-gray-500">Scenario Planning & Capacity Analysis</p>
              </div>
            </div>
            
            {/* View Mode Toggle */}
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('single')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  viewMode === 'single' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Single Scenario
              </button>
              <button
                onClick={() => setViewMode('comparison')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  viewMode === 'comparison' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Comparison
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-cols-12 gap-6">
          {/* Scenarios Sidebar */}
          <div className="col-span-3">
            <div className="mb-4">
              <button
                onClick={handleCreateNew}
                className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
              >
                <Plus size={18} />
                New Scenario
              </button>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                Your Scenarios
              </h3>
              {filteredScenarios.length === 0 ? (
                <div className="bg-white border border-gray-200 rounded-lg p-4 text-center text-sm text-gray-600">
                  No scenarios yet. Create one to get started!
                </div>
              ) : (
                filteredScenarios.map(scenario => (
                  <ScenarioCard
                    key={scenario.id}
                    scenario={scenario}
                    isActive={activeScenarioId === scenario.id}
                    onSelect={(id) => {
                      setActiveScenarioId(id);
                      if (viewMode === 'comparison' && !selectedScenarioIds.includes(id)) {
                        setSelectedScenarioIds([...selectedScenarioIds, id]);
                      }
                    }}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onDuplicate={handleDuplicate}
                    isBaseline={scenario.id.includes('baseline')}
                  />
                ))
              )}
            </div>

            {/* Insights Panel */}
            <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <AlertCircle className="text-blue-600 flex-shrink-0 mt-0.5" size={18} />
                <div>
                  <div className="font-semibold text-blue-900 text-sm mb-1">Planning Insights</div>
                  <div className="text-xs text-blue-800 space-y-1">
                    <div>• Plan staff recruitment 18 months ahead</div>
                    <div>• Consider capacity expansion early</div>
                    <div>• Review scenarios quarterly</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="col-span-9">
            {viewMode === 'single' ? (
              activeScenario ? (
                <ProjectionView 
                  scenario={activeScenario} 
                  specialtyFilter={specialtyFilter}
                />
              ) : (
                <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
                  <p className="text-gray-600">Select a scenario from the sidebar to view projections</p>
                </div>
              )
            ) : (
              <ComparisonView
                scenarios={filteredScenarios}
                selectedScenarioIds={selectedScenarioIds}
                onScenarioSelectionChange={setSelectedScenarioIds}
              />
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
