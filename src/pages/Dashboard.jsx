import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import TrustView from '../components/dashboard/TrustView';
import SpecialtyView from '../components/dashboard/SpecialtyView';
import ConsultantView from '../components/dashboard/ConsultantView';
import MetricTrendModal from '../components/dashboard/MetricTrendModal';
import { useTrustData, useSpecialtyData, useConsultantData, useMetricTrend } from '../hooks/useDashboardData';
import { TABS, DATE_RANGES, VIEW_LEVELS } from '../utils/constants';
import { generateTrendData } from '../utils/calculations';

/**
 * Dashboard page - main orchestration component
 * Manages state and navigation between trust/specialty/consultant views
 */
export default function Dashboard() {
  // State management
  const [viewLevel, setViewLevel] = useState(VIEW_LEVELS.TRUST);
  const [selectedSpecialty, setSelectedSpecialty] = useState(null);
  const [selectedConsultant, setSelectedConsultant] = useState(null);
  const [activeTab, setActiveTab] = useState(TABS.OUTPATIENTS);
  const [dateRange, setDateRange] = useState(DATE_RANGES.CURRENT);
  const [selectedMetric, setSelectedMetric] = useState(null);

  // Data fetching based on view level
  const trustQuery = useTrustData(activeTab, dateRange);
  const specialtyQuery = useSpecialtyData(
    selectedSpecialty?.id, 
    activeTab, 
    dateRange, 
    viewLevel === VIEW_LEVELS.SPECIALTY
  );
  const consultantQuery = useConsultantData(
    selectedConsultant?.id, 
    activeTab, 
    dateRange, 
    viewLevel === VIEW_LEVELS.CONSULTANT
  );

  // Fetch metric trend data when modal is open
  const trendQuery = useMetricTrend(
    viewLevel,
    viewLevel === VIEW_LEVELS.TRUST ? null : 
      viewLevel === VIEW_LEVELS.SPECIALTY ? selectedSpecialty?.id : selectedConsultant?.id,
    selectedMetric?.type,
    activeTab,
    dateRange,
    !!selectedMetric // Only fetch when metric is selected
  );

  // Navigation handlers
  const handleSpecialtyClick = (specialty) => {
    setSelectedSpecialty(specialty);
    setViewLevel(VIEW_LEVELS.SPECIALTY);
  };

  const handleConsultantClick = (consultant) => {
    setSelectedConsultant(consultant);
    setViewLevel(VIEW_LEVELS.CONSULTANT);
  };

  const handleBackToTrust = () => {
    setViewLevel(VIEW_LEVELS.TRUST);
    setSelectedSpecialty(null);
    setSelectedConsultant(null);
  };

  const handleBackToSpecialty = () => {
    setViewLevel(VIEW_LEVELS.SPECIALTY);
    setSelectedConsultant(null);
  };

  const handleMetricClick = (metric) => {
    setSelectedMetric(metric);
  };

  const handleCloseMetricModal = () => {
    setSelectedMetric(null);
  };

  // Tab change handler - reset to trust view when changing tabs
  const handleTabChange = (newTab) => {
    setActiveTab(newTab);
    setViewLevel(VIEW_LEVELS.TRUST);
    setSelectedSpecialty(null);
    setSelectedConsultant(null);
  };

  // Date range change handler
  const handleDateRangeChange = (newDateRange) => {
    setDateRange(newDateRange);
  };

  // Breadcrumb click handlers
  const handleBreadcrumbClick = (level) => {
    if (level === VIEW_LEVELS.TRUST) {
      handleBackToTrust();
    } else if (level === VIEW_LEVELS.SPECIALTY) {
      handleBackToSpecialty();
    }
  };

  // Get entity name for metric trend modal
  const getEntityName = () => {
    if (viewLevel === VIEW_LEVELS.CONSULTANT) {
      return selectedConsultant?.name || 'Consultant';
    } else if (viewLevel === VIEW_LEVELS.SPECIALTY) {
      return selectedSpecialty?.name || 'Specialty';
    }
    return 'Trust Level';
  };

  // Generate trend data - will use real data from API when available
  const getTrendData = () => {
    if (trendQuery.data && trendQuery.data.trendData) {
      const apiData = trendQuery.data.trendData;
      
      // Fix backend data to show previous month as current and reverse order if needed
      // Backend should fix this, but we'll handle it client-side for now
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const currentDate = new Date();
      const previousMonth = (currentDate.getMonth() - 1 + 12) % 12;
      const previousMonthName = months[previousMonth];
      
      // Check if data needs to be corrected
      if (apiData.length > 0) {
        const lastMonth = apiData[apiData.length - 1].month;
        const currentMonthName = months[currentDate.getMonth()];
        
        // If last item shows current month instead of previous month, we need to fix it
        if (lastMonth === currentMonthName && lastMonth !== previousMonthName) {
          // Shift data back by one month
          return apiData.map((item, idx) => {
            const newMonthIndex = (previousMonth - (apiData.length - 1 - idx) + 12) % 12;
            return {
              ...item,
              month: months[newMonthIndex]
            };
          });
        }
        
        // Check if data is in reverse order (newest first instead of oldest first)
        if (apiData.length >= 2) {
          const firstMonthIdx = months.indexOf(apiData[0].month);
          const secondMonthIdx = months.indexOf(apiData[1].month);
          
          // If first month comes after second month in calendar, data is reversed
          if (firstMonthIdx > secondMonthIdx && !(firstMonthIdx === 11 && secondMonthIdx === 0)) {
            return [...apiData].reverse();
          }
        }
      }
      
      return apiData;
    }
    // Fallback to generated data if API doesn't provide it yet
    if (selectedMetric) {
      return generateTrendData(
        selectedMetric.actual,
        selectedMetric.variance,
        dateRange === DATE_RANGES.LAST_3_MONTHS ? 3 : 6
      );
    }
    return [];
  };

  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* Metric Trend Modal */}
      {selectedMetric && (
        <MetricTrendModal 
          metric={selectedMetric} 
          trendData={getTrendData()}
          onClose={handleCloseMetricModal}
          entityName={getEntityName()}
          isLoading={trendQuery.isLoading}
        />
      )}

      {/* Dashboard Header */}
      <DashboardHeader 
        activeTab={activeTab}
        onTabChange={handleTabChange}
        dateRange={dateRange}
        onDateRangeChange={handleDateRangeChange}
      />

      {/* Breadcrumb Navigation */}
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <span 
            className={`${
              viewLevel === VIEW_LEVELS.TRUST 
                ? 'font-semibold text-gray-900' 
                : 'cursor-pointer hover:text-gray-900'
            }`} 
            onClick={() => handleBreadcrumbClick(VIEW_LEVELS.TRUST)}
          >
            Trust
          </span>
          
          {viewLevel !== VIEW_LEVELS.TRUST && (
            <>
              <ChevronRight size={16} />
              <span 
                className={`${
                  viewLevel === VIEW_LEVELS.SPECIALTY 
                    ? 'font-semibold text-gray-900' 
                    : 'cursor-pointer hover:text-gray-900'
                }`} 
                onClick={() => handleBreadcrumbClick(VIEW_LEVELS.SPECIALTY)}
              >
                {selectedSpecialty?.name}
              </span>
            </>
          )}
          
          {viewLevel === VIEW_LEVELS.CONSULTANT && (
            <>
              <ChevronRight size={16} />
              <span className="font-semibold text-gray-900">
                {selectedConsultant?.name}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        {viewLevel === VIEW_LEVELS.TRUST && (
          <TrustView 
            data={trustQuery.data}
            onSpecialtyClick={handleSpecialtyClick}
            activeTab={activeTab}
            isLoading={trustQuery.isLoading}
            error={trustQuery.error}
          />
        )}
        
        {viewLevel === VIEW_LEVELS.SPECIALTY && (
          <SpecialtyView 
            data={specialtyQuery.data}
            onBack={handleBackToTrust}
            onConsultantClick={handleConsultantClick}
            onMetricClick={handleMetricClick}
            activeTab={activeTab}
            isLoading={specialtyQuery.isLoading}
            error={specialtyQuery.error}
          />
        )}
        
        {viewLevel === VIEW_LEVELS.CONSULTANT && (
          <ConsultantView 
            data={consultantQuery.data}
            specialtyName={selectedSpecialty?.name}
            onBack={handleBackToSpecialty}
            onMetricClick={handleMetricClick}
            activeTab={activeTab}
            isLoading={consultantQuery.isLoading}
            error={consultantQuery.error}
          />
        )}
      </div>
    </div>
  );
}
