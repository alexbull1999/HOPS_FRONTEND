// Part 1 of 4: Imports, State, and Data
import React, { useState } from 'react';
import { ChevronRight, ChevronLeft, Calendar, TrendingUp, TrendingDown, Users, Activity, AlertCircle, X, Plus, Edit2, Trash2, Copy, Save, Target, BarChart3 } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const App = () => {
  // Main navigation
  const [mainView, setMainView] = useState('dashboard');
  
  // Dashboard states
  const [viewLevel, setViewLevel] = useState('trust');
  const [selectedSpecialty, setSelectedSpecialty] = useState(null);
  const [selectedConsultant, setSelectedConsultant] = useState(null);
  const [activeTab, setActiveTab] = useState('outpatients');
  const [dateRange, setDateRange] = useState('current');
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState(null);

  // Forecasting states
  const [activeScenario, setActiveScenario] = useState('baseline');
  const [viewMode, setViewMode] = useState('single');
  const [selectedScenarios, setSelectedScenarios] = useState(['baseline']);
  const [editingScenario, setEditingScenario] = useState(null);

  // Baseline forecasting data
  const baselineData = {
    specialties: [
      { id: 'ophthalmology', name: 'Ophthalmology', currentDemand: 82380, currentStaff: 4 },
      { id: 'cardiology', name: 'Cardiology', currentDemand: 75600, currentStaff: 3 },
      { id: 'orthopaedics', name: 'Orthopaedics', currentDemand: 124800, currentStaff: 3 }
    ]
  };

  const [scenarios, setScenarios] = useState({
    baseline: {
      id: 'baseline',
      name: 'Baseline - 5% Growth',
      description: 'Standard 5% annual growth across all specialties',
      created: '2025-10-01',
      timeHorizon: 5,
      overallGrowth: 5,
      specialtyAdjustments: { ophthalmology: 5, cardiology: 5, orthopaedics: 5 }
    },
    conservative: {
      id: 'conservative',
      name: 'Conservative Growth',
      description: 'Lower growth scenario with 3% average',
      created: '2025-10-15',
      timeHorizon: 5,
      overallGrowth: 3,
      specialtyAdjustments: { ophthalmology: 3, cardiology: 2, orthopaedics: 4 }
    },
    aggressive: {
      id: 'aggressive',
      name: 'Aggressive Expansion',
      description: 'High growth targeting new services',
      created: '2025-10-20',
      timeHorizon: 5,
      overallGrowth: 8,
      specialtyAdjustments: { ophthalmology: 10, cardiology: 7, orthopaedics: 8 }
    }
  });

   // Mock data structure (same as in the prototype)
   const trustData = {
    outpatients: {
      specialties: [
        {
          id: 'ophthalmology',
          name: 'Ophthalmology',
          metrics: {
            clinicsDone: { actual: 245, planned: 260, variance: -5.8 },
            patientsPerClinic: { actual: 8.2, benchmark: 9.5, variance: -13.7 },
            firstFollowRatio: { actual: 0.31, target: 0.28, variance: 10.7 },
            dnaRate: { actual: 6.8, benchmark: 5.5, variance: 23.6 },
            hicRate: { actual: 3.2, benchmark: 2.0, variance: 60.0 },
            picRate: { actual: 4.1, benchmark: 3.5, variance: 17.1 }
          },
          consultants: [
            {
              id: 'oph-cons-1',
              name: 'Dr. Sarah Mitchell',
              metrics: {
                clinicsDone: { actual: 42, planned: 45, variance: -6.7 },
                patientsPerClinic: { actual: 7.8, benchmark: 9.5, variance: -17.9 },
                firstFollowRatio: { actual: 0.28, target: 0.28, variance: 0 },
                dnaRate: { actual: 5.2, benchmark: 5.5, variance: -5.5 },
                hicRate: { actual: 2.1, benchmark: 2.0, variance: 5.0 },
                picRate: { actual: 3.8, benchmark: 3.5, variance: 8.6 }
              }
            },
            {
              id: 'oph-cons-2',
              name: 'Dr. James Chen',
              metrics: {
                clinicsDone: { actual: 38, planned: 42, variance: -9.5 },
                patientsPerClinic: { actual: 9.1, benchmark: 9.5, variance: -4.2 },
                firstFollowRatio: { actual: 0.35, target: 0.28, variance: 25.0 },
                dnaRate: { actual: 8.5, benchmark: 5.5, variance: 54.5 },
                hicRate: { actual: 4.8, benchmark: 2.0, variance: 140.0 },
                picRate: { actual: 5.2, benchmark: 3.5, variance: 48.6 }
              }
            },
            {
              id: 'oph-cons-3',
              name: 'Dr. Emma Thompson',
              metrics: {
                clinicsDone: { actual: 52, planned: 50, variance: 4.0 },
                patientsPerClinic: { actual: 9.8, benchmark: 9.5, variance: 3.2 },
                firstFollowRatio: { actual: 0.29, target: 0.28, variance: 3.6 },
                dnaRate: { actual: 4.9, benchmark: 5.5, variance: -10.9 },
                hicRate: { actual: 1.8, benchmark: 2.0, variance: -10.0 },
                picRate: { actual: 3.2, benchmark: 3.5, variance: -8.6 }
              }
            },
            {
              id: 'oph-cons-4',
              name: 'Dr. Michael Patel',
              metrics: {
                clinicsDone: { actual: 61, planned: 58, variance: 5.2 },
                patientsPerClinic: { actual: 8.9, benchmark: 9.5, variance: -6.3 },
                firstFollowRatio: { actual: 0.32, target: 0.28, variance: 14.3 },
                dnaRate: { actual: 7.2, benchmark: 5.5, variance: 30.9 },
                hicRate: { actual: 2.9, benchmark: 2.0, variance: 45.0 },
                picRate: { actual: 4.5, benchmark: 3.5, variance: 28.6 }
              }
            }
          ]
        },
        {
          id: 'cardiology',
          name: 'Cardiology',
          metrics: {
            clinicsDone: { actual: 198, planned: 195, variance: 1.5 },
            patientsPerClinic: { actual: 9.8, benchmark: 9.5, variance: 3.2 },
            firstFollowRatio: { actual: 0.25, target: 0.28, variance: -10.7 },
            dnaRate: { actual: 4.2, benchmark: 5.5, variance: -23.6 },
            hicRate: { actual: 1.8, benchmark: 2.0, variance: -10.0 },
            picRate: { actual: 3.1, benchmark: 3.5, variance: -11.4 }
          },
          consultants: [
            {
              id: 'card-cons-1',
              name: 'Dr. Rachel Foster',
              metrics: {
                clinicsDone: { actual: 48, planned: 48, variance: 0 },
                patientsPerClinic: { actual: 10.2, benchmark: 9.5, variance: 7.4 },
                firstFollowRatio: { actual: 0.24, target: 0.28, variance: -14.3 },
                dnaRate: { actual: 3.8, benchmark: 5.5, variance: -30.9 },
                hicRate: { actual: 1.5, benchmark: 2.0, variance: -25.0 },
                picRate: { actual: 2.9, benchmark: 3.5, variance: -17.1 }
              }
            },
            {
              id: 'card-cons-2',
              name: 'Dr. David Williams',
              metrics: {
                clinicsDone: { actual: 52, planned: 50, variance: 4.0 },
                patientsPerClinic: { actual: 9.5, benchmark: 9.5, variance: 0 },
                firstFollowRatio: { actual: 0.26, target: 0.28, variance: -7.1 },
                dnaRate: { actual: 4.5, benchmark: 5.5, variance: -18.2 },
                hicRate: { actual: 2.1, benchmark: 2.0, variance: 5.0 },
                picRate: { actual: 3.3, benchmark: 3.5, variance: -5.7 }
              }
            },
            {
              id: 'card-cons-3',
              name: 'Dr. Aisha Khan',
              metrics: {
                clinicsDone: { actual: 50, planned: 49, variance: 2.0 },
                patientsPerClinic: { actual: 9.7, benchmark: 9.5, variance: 2.1 },
                firstFollowRatio: { actual: 0.25, target: 0.28, variance: -10.7 },
                dnaRate: { actual: 4.3, benchmark: 5.5, variance: -21.8 },
                hicRate: { actual: 1.6, benchmark: 2.0, variance: -20.0 },
                picRate: { actual: 3.0, benchmark: 3.5, variance: -14.3 }
              }
            }
          ]
        },
        {
          id: 'orthopaedics',
          name: 'Orthopaedics',
          metrics: {
            clinicsDone: { actual: 312, planned: 320, variance: -2.5 },
            patientsPerClinic: { actual: 8.7, benchmark: 9.5, variance: -8.4 },
            firstFollowRatio: { actual: 0.33, target: 0.28, variance: 17.9 },
            dnaRate: { actual: 7.8, benchmark: 5.5, variance: 41.8 },
            hicRate: { actual: 3.8, benchmark: 2.0, variance: 90.0 },
            picRate: { actual: 4.8, benchmark: 3.5, variance: 37.1 }
          },
          consultants: [
            {
              id: 'orth-cons-1',
              name: 'Mr. Thomas Anderson',
              metrics: {
                clinicsDone: { actual: 58, planned: 60, variance: -3.3 },
                patientsPerClinic: { actual: 8.9, benchmark: 9.5, variance: -6.3 },
                firstFollowRatio: { actual: 0.31, target: 0.28, variance: 10.7 },
                dnaRate: { actual: 7.2, benchmark: 5.5, variance: 30.9 },
                hicRate: { actual: 3.5, benchmark: 2.0, variance: 75.0 },
                picRate: { actual: 4.5, benchmark: 3.5, variance: 28.6 }
              }
            },
            {
              id: 'orth-cons-2',
              name: 'Mr. Robert Harris',
              metrics: {
                clinicsDone: { actual: 62, planned: 64, variance: -3.1 },
                patientsPerClinic: { actual: 8.5, benchmark: 9.5, variance: -10.5 },
                firstFollowRatio: { actual: 0.35, target: 0.28, variance: 25.0 },
                dnaRate: { actual: 8.5, benchmark: 5.5, variance: 54.5 },
                hicRate: { actual: 4.2, benchmark: 2.0, variance: 110.0 },
                picRate: { actual: 5.1, benchmark: 3.5, variance: 45.7 }
              }
            },
            {
              id: 'orth-cons-3',
              name: 'Ms. Sophie Martinez',
              metrics: {
                clinicsDone: { actual: 65, planned: 64, variance: 1.6 },
                patientsPerClinic: { actual: 8.8, benchmark: 9.5, variance: -7.4 },
                firstFollowRatio: { actual: 0.32, target: 0.28, variance: 14.3 },
                dnaRate: { actual: 7.5, benchmark: 5.5, variance: 36.4 },
                hicRate: { actual: 3.6, benchmark: 2.0, variance: 80.0 },
                picRate: { actual: 4.7, benchmark: 3.5, variance: 34.3 }
              }
            }
          ]
        }
      ]
    },
    theatres: {
      specialties: [
        {
          id: 'ophthalmology',
          name: 'Ophthalmology',
          metrics: {
            sessionsDone: { actual: 185, planned: 195, variance: -5.1 },
            patientsPerSession: { actual: 3.2, benchmark: 3.8, variance: -15.8 },
            touchtimeUtil: { actual: 72.5, benchmark: 80.0, variance: -9.4 },
            cancellations: { actual: 8.2, benchmark: 5.0, variance: 64.0 },
            lateStarts: { actual: 15.3, benchmark: 10.0, variance: 53.0 },
            earlyFinish: { actual: 12.8, benchmark: 8.0, variance: 60.0 }
          },
          consultants: [
            {
              id: 'oph-cons-1',
              name: 'Dr. Sarah Mitchell',
              metrics: {
                sessionsDone: { actual: 38, planned: 42, variance: -9.5 },
                patientsPerSession: { actual: 2.9, benchmark: 3.8, variance: -23.7 },
                touchtimeUtil: { actual: 68.5, benchmark: 80.0, variance: -14.4 },
                cancellations: { actual: 9.5, benchmark: 5.0, variance: 90.0 },
                lateStarts: { actual: 18.2, benchmark: 10.0, variance: 82.0 },
                earlyFinish: { actual: 14.5, benchmark: 8.0, variance: 81.3 }
              }
            },
            {
              id: 'oph-cons-2',
              name: 'Dr. James Chen',
              metrics: {
                sessionsDone: { actual: 45, planned: 48, variance: -6.3 },
                patientsPerSession: { actual: 3.4, benchmark: 3.8, variance: -10.5 },
                touchtimeUtil: { actual: 75.2, benchmark: 80.0, variance: -6.0 },
                cancellations: { actual: 7.8, benchmark: 5.0, variance: 56.0 },
                lateStarts: { actual: 14.5, benchmark: 10.0, variance: 45.0 },
                earlyFinish: { actual: 11.2, benchmark: 8.0, variance: 40.0 }
              }
            },
            {
              id: 'oph-cons-3',
              name: 'Dr. Emma Thompson',
              metrics: {
                sessionsDone: { actual: 52, planned: 50, variance: 4.0 },
                patientsPerSession: { actual: 3.6, benchmark: 3.8, variance: -5.3 },
                touchtimeUtil: { actual: 78.5, benchmark: 80.0, variance: -1.9 },
                cancellations: { actual: 4.2, benchmark: 5.0, variance: -16.0 },
                lateStarts: { actual: 8.5, benchmark: 10.0, variance: -15.0 },
                earlyFinish: { actual: 7.2, benchmark: 8.0, variance: -10.0 }
              }
            },
            {
              id: 'oph-cons-4',
              name: 'Dr. Michael Patel',
              metrics: {
                sessionsDone: { actual: 50, planned: 48, variance: 4.2 },
                patientsPerSession: { actual: 3.3, benchmark: 3.8, variance: -13.2 },
                touchtimeUtil: { actual: 73.8, benchmark: 80.0, variance: -7.8 },
                cancellations: { actual: 6.5, benchmark: 5.0, variance: 30.0 },
                lateStarts: { actual: 12.8, benchmark: 10.0, variance: 28.0 },
                earlyFinish: { actual: 10.5, benchmark: 8.0, variance: 31.3 }
              }
            }
          ]
        },
        {
          id: 'cardiology',
          name: 'Cardiology',
          metrics: {
            sessionsDone: { actual: 145, planned: 148, variance: -2.0 },
            patientsPerSession: { actual: 2.8, benchmark: 3.2, variance: -12.5 },
            touchtimeUtil: { actual: 78.2, benchmark: 80.0, variance: -2.3 },
            cancellations: { actual: 4.5, benchmark: 5.0, variance: -10.0 },
            lateStarts: { actual: 9.8, benchmark: 10.0, variance: -2.0 },
            earlyFinish: { actual: 8.5, benchmark: 8.0, variance: 6.3 }
          },
          consultants: [
            {
              id: 'card-cons-1',
              name: 'Dr. Rachel Foster',
              metrics: {
                sessionsDone: { actual: 48, planned: 50, variance: -4.0 },
                patientsPerSession: { actual: 2.9, benchmark: 3.2, variance: -9.4 },
                touchtimeUtil: { actual: 79.5, benchmark: 80.0, variance: -0.6 },
                cancellations: { actual: 3.8, benchmark: 5.0, variance: -24.0 },
                lateStarts: { actual: 8.5, benchmark: 10.0, variance: -15.0 },
                earlyFinish: { actual: 7.2, benchmark: 8.0, variance: -10.0 }
              }
            },
            {
              id: 'card-cons-2',
              name: 'Dr. David Williams',
              metrics: {
                sessionsDone: { actual: 50, planned: 49, variance: 2.0 },
                patientsPerSession: { actual: 2.8, benchmark: 3.2, variance: -12.5 },
                touchtimeUtil: { actual: 77.8, benchmark: 80.0, variance: -2.8 },
                cancellations: { actual: 5.2, benchmark: 5.0, variance: 4.0 },
                lateStarts: { actual: 10.5, benchmark: 10.0, variance: 5.0 },
                earlyFinish: { actual: 9.1, benchmark: 8.0, variance: 13.8 }
              }
            },
            {
              id: 'card-cons-3',
              name: 'Dr. Aisha Khan',
              metrics: {
                sessionsDone: { actual: 47, planned: 49, variance: -4.1 },
                patientsPerSession: { actual: 2.7, benchmark: 3.2, variance: -15.6 },
                touchtimeUtil: { actual: 77.5, benchmark: 80.0, variance: -3.1 },
                cancellations: { actual: 4.8, benchmark: 5.0, variance: -4.0 },
                lateStarts: { actual: 10.2, benchmark: 10.0, variance: 2.0 },
                earlyFinish: { actual: 8.8, benchmark: 8.0, variance: 10.0 }
              }
            }
          ]
        },
        {
          id: 'orthopaedics',
          name: 'Orthopaedics',
          metrics: {
            sessionsDone: { actual: 265, planned: 280, variance: -5.4 },
            patientsPerSession: { actual: 4.1, benchmark: 4.5, variance: -8.9 },
            touchtimeUtil: { actual: 68.5, benchmark: 80.0, variance: -14.4 },
            cancellations: { actual: 12.5, benchmark: 5.0, variance: 150.0 },
            lateStarts: { actual: 22.3, benchmark: 10.0, variance: 123.0 },
            earlyFinish: { actual: 18.5, benchmark: 8.0, variance: 131.3 }
          },
          consultants: [
            {
              id: 'orth-cons-1',
              name: 'Mr. Thomas Anderson',
              metrics: {
                sessionsDone: { actual: 62, planned: 68, variance: -8.8 },
                patientsPerSession: { actual: 4.2, benchmark: 4.5, variance: -6.7 },
                touchtimeUtil: { actual: 65.5, benchmark: 80.0, variance: -18.1 },
                cancellations: { actual: 14.2, benchmark: 5.0, variance: 184.0 },
                lateStarts: { actual: 25.8, benchmark: 10.0, variance: 158.0 },
                earlyFinish: { actual: 21.5, benchmark: 8.0, variance: 168.8 }
              }
            },
            {
              id: 'orth-cons-2',
              name: 'Mr. Robert Harris',
              metrics: {
                sessionsDone: { actual: 65, planned: 70, variance: -7.1 },
                patientsPerSession: { actual: 4.0, benchmark: 4.5, variance: -11.1 },
                touchtimeUtil: { actual: 67.2, benchmark: 80.0, variance: -16.0 },
                cancellations: { actual: 13.5, benchmark: 5.0, variance: 170.0 },
                lateStarts: { actual: 23.5, benchmark: 10.0, variance: 135.0 },
                earlyFinish: { actual: 19.8, benchmark: 8.0, variance: 147.5 }
              }
            },
            {
              id: 'orth-cons-3',
              name: 'Ms. Sophie Martinez',
              metrics: {
                sessionsDone: { actual: 72, planned: 71, variance: 1.4 },
                patientsPerSession: { actual: 4.1, benchmark: 4.5, variance: -8.9 },
                touchtimeUtil: { actual: 72.5, benchmark: 80.0, variance: -9.4 },
                cancellations: { actual: 9.8, benchmark: 5.0, variance: 96.0 },
                lateStarts: { actual: 18.2, benchmark: 10.0, variance: 82.0 },
                earlyFinish: { actual: 14.5, benchmark: 8.0, variance: 81.3 }
              }
            }
          ]
        }
      ]
    }
  };

  // Part 2 of 4: Helper Functions and Utility Components
  
  // Helper functions
  const generateTrendData = (baseline, variance, periods = 6) => {
    const months = ['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];
    return months.slice(-periods).map((month, idx) => ({
      month,
      actual: baseline * (1 + (Math.random() - 0.5) * 0.1 + (variance / 100) * (idx / periods)),
      target: baseline,
      benchmark: baseline * 1.05
    }));
  };

  const calculateProjections = (scenarioId) => {
    const scenario = scenarios[scenarioId];
    const projections = [];
    
    baselineData.specialties.forEach(specialty => {
      const growthRate = scenario.specialtyAdjustments[specialty.id] / 100;
      const years = [];
      
      for (let year = 0; year <= scenario.timeHorizon; year++) {
        const demand = Math.round(specialty.currentDemand * Math.pow(1 + growthRate, year));
        const requiredStaff = Math.ceil(demand / (specialty.currentDemand / specialty.currentStaff));
        const additionalStaff = requiredStaff - specialty.currentStaff;
        
        years.push({
          year: 2025 + year,
          demand,
          requiredStaff,
          additionalStaff,
          capacityGap: demand - specialty.currentDemand,
          utilizationRate: (specialty.currentStaff / requiredStaff) * 100
        });
      }
      
      projections.push({
        specialty: specialty.name,
        specialtyId: specialty.id,
        currentDemand: specialty.currentDemand,
        currentStaff: specialty.currentStaff,
        growthRate: scenario.specialtyAdjustments[specialty.id],
        years
      });
    });
    
    return projections;
  };

  const generateTimelineData = (scenarioId) => {
    const projections = calculateProjections(scenarioId);
    const years = projections[0].years.map(y => y.year);
    
    return years.map(year => {
      const dataPoint = { year };
      projections.forEach(proj => {
        const yearData = proj.years.find(y => y.year === year);
        dataPoint[proj.specialty] = yearData.demand;
      });
      return dataPoint;
    });
  };

  const generateComparisonData = () => {
    return baselineData.specialties.map(specialty => {
      const data = { specialty: specialty.name };
      selectedScenarios.forEach(scenarioId => {
        const proj = calculateProjections(scenarioId).find(p => p.specialtyId === specialty.id);
        data[scenarios[scenarioId].name] = proj.years[5].demand;
      });
      return data;
    });
  };

  const getMetricLabel = (key, tab) => {
    if (tab === 'outpatients') {
      const labels = {
        clinicsDone: 'Clinics Done',
        patientsPerClinic: 'Patients Per Clinic',
        firstFollowRatio: 'First:Follow-up Ratio',
        dnaRate: 'DNA Rate',
        hicRate: 'HIC Rate',
        picRate: 'PIC Rate'
      };
      return labels[key] || key;
    } else {
      const labels = {
        sessionsDone: 'Sessions Done',
        patientsPerSession: 'Patients Per Session',
        touchtimeUtil: 'Touchtime Utilization',
        cancellations: 'Cancellation Rate',
        lateStarts: 'Late Start (mins avg)',
        earlyFinish: 'Early Finish (mins avg)'
      };
      return labels[key] || key;
    }
  };

  const getStatusColor = (variance, metricType) => {
    const lowerIsBetter = ['dnaRate', 'hicRate', 'picRate', 'clinicsDone', 'cancellations', 'lateStarts', 'earlyFinish', 'sessionsDone'];
    
    if (metricType === 'firstFollowRatio') {
      if (Math.abs(variance) <= 10) return 'text-emerald-600 bg-emerald-50';
      if (Math.abs(variance) <= 20) return 'text-amber-600 bg-amber-50';
      return 'text-red-600 bg-red-50';
    }
    
    if (lowerIsBetter.includes(metricType)) {
      if (variance <= -10) return 'text-emerald-600 bg-emerald-50';
      if (variance <= 10) return 'text-amber-600 bg-amber-50';
      return 'text-red-600 bg-red-50';
    }
    
    if (variance >= 0) return 'text-emerald-600 bg-emerald-50';
    if (variance >= -10) return 'text-amber-600 bg-amber-50';
    return 'text-red-600 bg-red-50';
  };

  // Small reusable components
  const MetricCard = ({ label, actual, target, variance, metricType, onClick }) => {
    const colorClass = getStatusColor(variance, metricType);
    
    return (
      <div 
        onClick={onClick}
        className={`bg-white border border-gray-200 rounded-lg p-4 ${onClick ? 'cursor-pointer hover:shadow-lg hover:border-blue-300 transition-all' : ''}`}
      >
        <div className="text-sm text-gray-600 mb-2">{label}</div>
        <div className="flex items-end justify-between">
          <div>
            <div className="text-3xl font-bold text-gray-900">
              {actual?.toFixed(1)}
            </div>
            {target && (
              <div className="text-xs text-gray-500 mt-1">
                Target: {target.toFixed(1)}
              </div>
            )}
          </div>
          <div className={`${colorClass} px-2 py-1 rounded text-sm font-semibold flex items-center gap-1`}>
            {variance > 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            {variance > 0 ? '+' : ''}{variance.toFixed(1)}%
          </div>
        </div>
        {onClick && (
          <div className="text-xs text-blue-600 mt-2">Click to view trend</div>
        )}
      </div>
    );
  };

  const MetricTrendModal = ({ metric, onClose }) => {
    if (!metric) return null;
    const trendData = generateTrendData(metric.actual, metric.variance, 6);

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-auto">
          <div className="p-6 border-b border-gray-200 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-gray-900">{metric.label}</h3>
              <p className="text-sm text-gray-600 mt-1">
                {selectedConsultant?.name || selectedSpecialty?.name || 'Trust Level'}
              </p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X size={24} />
            </button>
          </div>
          
          <div className="p-6">
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-1">Current Value</div>
                <div className="text-2xl font-bold text-gray-900">{metric.actual.toFixed(1)}</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-1">Target/Benchmark</div>
                <div className="text-2xl font-bold text-gray-900">{metric.target.toFixed(1)}</div>
              </div>
              <div className={`${getStatusColor(metric.variance, metric.type)} rounded-lg p-4`}>
                <div className="text-sm mb-1">Variance</div>
                <div className="text-2xl font-bold flex items-center gap-2">
                  {metric.variance > 0 ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                  {metric.variance > 0 ? '+' : ''}{metric.variance.toFixed(1)}%
                </div>
              </div>
            </div>

            <div className="mb-4">
              <h4 className="text-sm font-semibold text-gray-700 mb-3">6-Month Trend</h4>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="actual" stroke="#3b82f6" strokeWidth={2} name="Actual" />
                  <Line type="monotone" dataKey="target" stroke="#10b981" strokeWidth={2} strokeDasharray="5 5" name="Target" />
                  <Line type="monotone" dataKey="benchmark" stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 5" name="Benchmark" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="font-semibold text-blue-900 mb-2">Trend Analysis</div>
              <div className="text-sm text-blue-800">
                {metric.variance > 20 ? (
                  <>This metric is significantly above target and requires immediate attention.</>
                ) : metric.variance > 10 ? (
                  <>This metric is moderately above target. Monitor closely.</>
                ) : metric.variance < -10 ? (
                  <>Excellent performance - consider sharing best practices.</>
                ) : (
                  <>This metric is within acceptable range.</>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const SpecialtyRow = ({ specialty, onClick }) => {
    const metrics = specialty.metrics;
    const metricKeys = Object.keys(metrics);
    
    return (
      <div 
        onClick={onClick}
        className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-all cursor-pointer mb-3"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Activity className="text-blue-600" size={24} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">{specialty.name}</h3>
              <div className="text-sm text-gray-500">{specialty.consultants?.length || 0} consultants</div>
            </div>
          </div>
          <ChevronRight className="text-gray-400" size={24} />
        </div>
        
        <div className="grid grid-cols-6 gap-3">
          {metricKeys.map(key => {
            const metric = metrics[key];
            const label = getMetricLabel(key, activeTab);
            const shortLabel = label.split(' ').slice(0, 2).join(' ');
            
            return (
              <div key={key} className="text-center">
                <div className="text-xs text-gray-500 mb-1">{shortLabel}</div>
                <div className={`text-lg font-bold ${getStatusColor(metric.variance, key)}`}>
                  {key.includes('Done') ? `${metric.actual}/${metric.planned}` : metric.actual.toFixed(1)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const ConsultantRow = ({ consultant, onClick }) => {
    const metrics = consultant.metrics;
    const metricKeys = Object.keys(metrics);
    
    return (
      <div 
        onClick={onClick}
        className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-all cursor-pointer mb-3"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Users className="text-purple-600" size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">{consultant.name}</h3>
            </div>
          </div>
          <ChevronRight className="text-gray-400" size={20} />
        </div>
        
        <div className="grid grid-cols-6 gap-3">
          {metricKeys.map(key => {
            const metric = metrics[key];
            const label = getMetricLabel(key, activeTab);
            const shortLabel = label.split(' ').slice(0, 2).join(' ');
            
            return (
              <div key={key} className="text-center">
                <div className="text-xs text-gray-500 mb-1">{shortLabel}</div>
                <div className={`text-base font-bold ${getStatusColor(metric.variance, key)}`}>
                  {key.includes('Done') ? `${metric.actual}/${metric.planned}` : metric.actual.toFixed(1)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Part 3 of 4: Dashboard Views and Forecasting Components

  // Dashboard render functions
  const renderTrustLevel = () => {
    const currentData = activeTab === 'outpatients' ? trustData.outpatients : trustData.theatres;
    
    return (
      <div>
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Trust Overview</h2>
          <p className="text-gray-600">Select a specialty to view detailed performance</p>
        </div>
        
        {currentData.specialties.map(specialty => (
          <SpecialtyRow 
            key={specialty.id}
            specialty={specialty}
            onClick={() => {
              setSelectedSpecialty(specialty);
              setViewLevel('specialty');
            }}
          />
        ))}
      </div>
    );
  };

  const renderSpecialtyLevel = () => {
    if (!selectedSpecialty) return null;
    const metricKeys = Object.keys(selectedSpecialty.metrics);
    
    return (
      <div>
        <button
          onClick={() => setViewLevel('trust')}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 font-medium"
        >
          <ChevronLeft size={20} />
          Back to Trust Overview
        </button>
        
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-14 h-14 bg-blue-100 rounded-lg flex items-center justify-center">
              <Activity className="text-blue-600" size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{selectedSpecialty.name}</h2>
              <p className="text-gray-600">{selectedSpecialty.consultants.length} consultants</p>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-3 gap-4 mb-8">
          {metricKeys.map(key => {
            const metric = selectedSpecialty.metrics[key];
            return (
              <MetricCard 
                key={key}
                label={getMetricLabel(key, activeTab)}
                actual={metric.actual}
                target={metric.planned || metric.benchmark || metric.target}
                variance={metric.variance}
                metricType={key}
                onClick={() => setSelectedMetric({
                  label: getMetricLabel(key, activeTab),
                  actual: metric.actual,
                  target: metric.planned || metric.benchmark || metric.target,
                  variance: metric.variance,
                  type: key
                })}
              />
            );
          })}
        </div>
        
        <div className="mb-4">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Consultant Performance</h3>
        </div>
        
        {selectedSpecialty.consultants.map(consultant => (
          <ConsultantRow 
            key={consultant.id}
            consultant={consultant}
            onClick={() => {
              setSelectedConsultant(consultant);
              setViewLevel('consultant');
            }}
          />
        ))}
      </div>
    );
  };

  const renderConsultantLevel = () => {
    if (!selectedConsultant) return null;
    const metricKeys = Object.keys(selectedConsultant.metrics);
    
    return (
      <div>
        <button
          onClick={() => setViewLevel('specialty')}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 font-medium"
        >
          <ChevronLeft size={20} />
          Back to {selectedSpecialty.name}
        </button>
        
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-14 h-14 bg-purple-100 rounded-lg flex items-center justify-center">
              <Users className="text-purple-600" size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{selectedConsultant.name}</h2>
              <p className="text-gray-600">{selectedSpecialty.name}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 flex items-start gap-3">
          <AlertCircle className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
          <div>
            <div className="font-semibold text-blue-900 mb-1">Key Insights</div>
            <div className="text-sm text-blue-800">
              <div>• Performance tracking enabled</div>
              <div>• Review job plan alignment</div>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-3 gap-4 mb-8">
          {metricKeys.map(key => {
            const metric = selectedConsultant.metrics[key];
            return (
              <MetricCard 
                key={key}
                label={getMetricLabel(key, activeTab)}
                actual={metric.actual}
                target={metric.planned || metric.benchmark || metric.target}
                variance={metric.variance}
                metricType={key}
                onClick={() => setSelectedMetric({
                  label: getMetricLabel(key, activeTab),
                  actual: metric.actual,
                  target: metric.planned || metric.benchmark || metric.target,
                  variance: metric.variance,
                  type: key
                })}
              />
            );
          })}
        </div>
      </div>
    );
  };

  // Forecasting Components
  const ScenarioCard = ({ scenario, isActive, onSelect, onEdit, onDelete, onDuplicate }) => (
    <div 
      className={`bg-white border-2 rounded-lg p-4 cursor-pointer transition-all ${
        isActive ? 'border-blue-500 shadow-lg' : 'border-gray-200 hover:border-blue-300'
      }`}
      onClick={() => onSelect(scenario.id)}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-bold text-gray-900 mb-1">{scenario.name}</h3>
          <p className="text-sm text-gray-600 mb-2">{scenario.description}</p>
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <Calendar size={12} />
              {scenario.created}
            </span>
            <span className="flex items-center gap-1">
              <Target size={12} />
              {scenario.timeHorizon} years
            </span>
          </div>
        </div>
        {isActive && <div className="w-3 h-3 bg-blue-500 rounded-full"></div>}
      </div>
      
      <div className="flex items-center justify-between pt-3 border-t border-gray-200">
        <div className="text-sm font-semibold text-gray-700">
          Avg Growth: {scenario.overallGrowth}%
        </div>
        <div className="flex gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); onDuplicate(scenario.id); }}
            className="p-1.5 hover:bg-gray-100 rounded transition-colors"
            title="Duplicate"
          >
            <Copy size={14} className="text-gray-600" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(scenario.id); }}
            className="p-1.5 hover:bg-blue-100 rounded transition-colors"
            title="Edit"
          >
            <Edit2 size={14} className="text-blue-600" />
          </button>
          {scenario.id !== 'baseline' && (
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(scenario.id); }}
              className="p-1.5 hover:bg-red-100 rounded transition-colors"
              title="Delete"
            >
              <Trash2 size={14} className="text-red-600" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  const ScenarioEditor = ({ scenarioId, onSave, onCancel }) => {
    const scenario = scenarios[scenarioId];
    const [editedScenario, setEditedScenario] = useState({ ...scenario });

    const handleSpecialtyChange = (specialtyId, value) => {
      setEditedScenario({
        ...editedScenario,
        specialtyAdjustments: {
          ...editedScenario.specialtyAdjustments,
          [specialtyId]: parseFloat(value) || 0
        }
      });
    };

    const handleSave = () => {
      setScenarios({ ...scenarios, [scenarioId]: editedScenario });
      onSave();
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-auto">
          <div className="p-6 border-b border-gray-200 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Edit Scenario</h3>
              <p className="text-sm text-gray-600 mt-1">{scenario.name}</p>
            </div>
            <button onClick={onCancel} className="text-gray-400 hover:text-gray-600">
              <X size={24} />
            </button>
          </div>

          <div className="p-6">
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Scenario Name</label>
              <input
                type="text"
                value={editedScenario.name}
                onChange={(e) => setEditedScenario({ ...editedScenario, name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
              <textarea
                value={editedScenario.description}
                onChange={(e) => setEditedScenario({ ...editedScenario, description: e.target.value })}
                rows={2}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Time Horizon (years)</label>
              <select
                value={editedScenario.timeHorizon}
                onChange={(e) => setEditedScenario({ ...editedScenario, timeHorizon: parseInt(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value={1}>1 Year</option>
                <option value={2}>2 Years</option>
                <option value={3}>3 Years</option>
                <option value={5}>5 Years</option>
              </select>
            </div>

            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-700 mb-4">Specialty Growth Rates (Annual %)</h4>
              
              {baselineData.specialties.map(specialty => (
                <div key={specialty.id} className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm text-gray-700 font-medium">{specialty.name}</label>
                    <span className="text-sm font-bold text-gray-900">
                      {editedScenario.specialtyAdjustments[specialty.id]}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="-5"
                    max="20"
                    step="0.5"
                    value={editedScenario.specialtyAdjustments[specialty.id]}
                    onChange={(e) => handleSpecialtyChange(specialty.id, e.target.value)}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>-5%</span>
                    <span>20%</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleSave}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
              >
                <Save size={18} />
                Save Changes
              </button>
              <button
                onClick={onCancel}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const ProjectionView = ({ scenarioId }) => {
    const projections = calculateProjections(scenarioId);
    const timelineData = generateTimelineData(scenarioId);
    const scenario = scenarios[scenarioId];

    return (
      <div>
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">{scenario.name}</h2>
          <p className="text-gray-600">{scenario.description}</p>
        </div>

        <div className="grid grid-cols-4 gap-4 mb-8">
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-1">Total Demand (Year 5)</div>
            <div className="text-2xl font-bold text-gray-900">
              {projections.reduce((sum, p) => sum + p.years[5].demand, 0).toLocaleString()}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              +{Math.round(((projections.reduce((sum, p) => sum + p.years[5].demand, 0) / projections.reduce((sum, p) => sum + p.currentDemand, 0)) - 1) * 100)}% vs current
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-1">Additional Staff Needed</div>
            <div className="text-2xl font-bold text-gray-900">
              +{projections.reduce((sum, p) => sum + p.years[5].additionalStaff, 0)}
            </div>
            <div className="text-xs text-gray-500 mt-1">By year 5 across all specialties</div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-1">Highest Growth Specialty</div>
            <div className="text-2xl font-bold text-gray-900">
              {projections.reduce((max, p) => p.growthRate > max.growthRate ? p : max).specialty}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {projections.reduce((max, p) => p.growthRate > max.growthRate ? p : max).growthRate}% annual growth
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-1">Capacity Gap (Year 5)</div>
            <div className="text-2xl font-bold text-red-600">
              {projections.reduce((sum, p) => sum + p.years[5].capacityGap, 0).toLocaleString()}
            </div>
            <div className="text-xs text-gray-500 mt-1">Additional patients vs current</div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Demand Projection Over Time</h3>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={timelineData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis />
              <Tooltip />
              <Legend />
              {projections.map((proj, idx) => (
                <Line 
                  key={proj.specialtyId}
                  type="monotone" 
                  dataKey={proj.specialty} 
                  stroke={['#3b82f6', '#10b981', '#f59e0b'][idx]} 
                  strokeWidth={2} 
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Specialty Breakdown - Year 5 Projections</h3>
          
          <div className="space-y-6">
            {projections.map((proj) => {
              const year5 = proj.years[5];
              
              return (
                <div key={proj.specialtyId} className="border-b border-gray-200 pb-6 last:border-0">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="font-bold text-gray-900">{proj.specialty}</h4>
                      <p className="text-sm text-gray-600">{proj.growthRate}% annual growth rate</p>
                    </div>
                    <div className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-semibold">
                      +{year5.additionalStaff} staff needed
                    </div>
                  </div>

                  <div className="grid grid-cols-5 gap-4">
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Current Demand</div>
                      <div className="text-lg font-bold text-gray-900">{proj.currentDemand.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Year 5 Demand</div>
                      <div className="text-lg font-bold text-gray-900">{year5.demand.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Current Staff</div>
                      <div className="text-lg font-bold text-gray-900">{proj.currentStaff}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Required Staff</div>
                      <div className="text-lg font-bold text-gray-900">{year5.requiredStaff}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Utilization</div>
                      <div className={`text-lg font-bold ${year5.utilizationRate < 70 ? 'text-red-600' : 'text-gray-900'}`}>
                        {year5.utilizationRate.toFixed(0)}%
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const ComparisonView = () => {
    const comparisonData = generateComparisonData();
    
    return (
      <div>
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Scenario Comparison</h2>
          <p className="text-gray-600">Comparing {selectedScenarios.length} scenarios at year 5</p>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
          <div className="font-semibold text-blue-900 mb-3">Select scenarios to compare:</div>
          <div className="flex flex-wrap gap-2">
            {Object.keys(scenarios).map(scenarioId => (
              <label
                key={scenarioId}
                className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-gray-200 rounded-lg cursor-pointer hover:border-blue-300 transition-colors"
              >
                <input
                  type="checkbox"
                  checked={selectedScenarios.includes(scenarioId)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedScenarios([...selectedScenarios, scenarioId]);
                    } else {
                      setSelectedScenarios(selectedScenarios.filter(id => id !== scenarioId));
                    }
                  }}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">{scenarios[scenarioId].name}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Demand Comparison by Specialty (Year 5)</h3>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={comparisonData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="specialty" />
              <YAxis />
              <Tooltip />
              <Legend />
              {selectedScenarios.map((scenarioId, idx) => (
                <Bar 
                  key={scenarioId}
                  dataKey={scenarios[scenarioId].name} 
                  fill={['#3b82f6', '#10b981', '#f59e0b'][idx % 3]} 
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Detailed Comparison</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-300">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Metric</th>
                  {selectedScenarios.map(scenarioId => (
                    <th key={scenarioId} className="text-left py-3 px-4 font-semibold text-gray-700">
                      {scenarios[scenarioId].name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-200">
                  <td className="py-3 px-4 font-medium text-gray-900">Total Demand (Year 5)</td>
                  {selectedScenarios.map(scenarioId => {
                    const projections = calculateProjections(scenarioId);
                    const total = projections.reduce((sum, p) => sum + p.years[5].demand, 0);
                    return (
                      <td key={scenarioId} className="py-3 px-4 text-gray-700">{total.toLocaleString()}</td>
                    );
                  })}
                </tr>
                <tr className="border-b border-gray-200">
                  <td className="py-3 px-4 font-medium text-gray-900">Additional Staff Required</td>
                  {selectedScenarios.map(scenarioId => {
                    const projections = calculateProjections(scenarioId);
                    const total = projections.reduce((sum, p) => sum + p.years[5].additionalStaff, 0);
                    return (
                      <td key={scenarioId} className="py-3 px-4 font-bold text-blue-600">+{total}</td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-gray-900">Capacity Gap</td>
                  {selectedScenarios.map(scenarioId => {
                    const projections = calculateProjections(scenarioId);
                    const gap = projections.reduce((sum, p) => sum + p.years[5].capacityGap, 0);
                    return (
                      <td key={scenarioId} className="py-3 px-4 font-bold text-red-600">{gap.toLocaleString()}</td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };
  
  // Part 4 of 4: Main Render and Export

  // Main return statement
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Modals */}
      {selectedMetric && mainView === 'dashboard' && (
        <MetricTrendModal 
          metric={selectedMetric} 
          onClose={() => setSelectedMetric(null)} 
        />
      )}

      {editingScenario && mainView === 'forecasting' && (
        <ScenarioEditor
          scenarioId={editingScenario}
          onSave={() => setEditingScenario(null)}
          onCancel={() => setEditingScenario(null)}
        />
      )}

      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                {mainView === 'dashboard' ? <Activity className="text-white" size={24} /> : <BarChart3 className="text-white" size={24} />}
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">HOPS</h1>
                <p className="text-xs text-gray-500">
                  {mainView === 'dashboard' ? 'Hospital Operations Performance System' : 'Demand Forecasting & Scenario Planning'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {/* Main Navigation */}
              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => {
                    setMainView('dashboard');
                    setViewLevel('trust');
                    setSelectedSpecialty(null);
                    setSelectedConsultant(null);
                  }}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    mainView === 'dashboard' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Dashboard
                </button>
                <button
                  onClick={() => setMainView('forecasting')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    mainView === 'forecasting' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Forecasting
                </button>
              </div>

              {/* Dashboard-specific controls */}
              {mainView === 'dashboard' && (
                <div className="flex bg-gray-100 rounded-lg p-1">
                  <button
                    onClick={() => {
                      setActiveTab('outpatients');
                      setViewLevel('trust');
                      setSelectedSpecialty(null);
                      setSelectedConsultant(null);
                    }}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                      activeTab === 'outpatients' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Outpatients
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('theatres');
                      setViewLevel('trust');
                      setSelectedSpecialty(null);
                      setSelectedConsultant(null);
                    }}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                      activeTab === 'theatres' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Theatres
                  </button>
                </div>
              )}

              {/* Forecasting-specific controls */}
              {mainView === 'forecasting' && (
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
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Breadcrumb - Dashboard only */}
      {mainView === 'dashboard' && (
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span 
              className={viewLevel === 'trust' ? 'font-semibold text-gray-900' : 'cursor-pointer hover:text-gray-900'} 
              onClick={() => setViewLevel('trust')}
            >
              Trust
            </span>
            {viewLevel !== 'trust' && (
              <>
                <ChevronRight size={16} />
                <span 
                  className={viewLevel === 'specialty' ? 'font-semibold text-gray-900' : 'cursor-pointer hover:text-gray-900'} 
                  onClick={() => setViewLevel('specialty')}
                >
                  {selectedSpecialty?.name}
                </span>
              </>
            )}
            {viewLevel === 'consultant' && (
              <>
                <ChevronRight size={16} />
                <span className="font-semibold text-gray-900">
                  {selectedConsultant?.name}
                </span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      {mainView === 'dashboard' ? (
        <div className="max-w-7xl mx-auto px-6 py-6">
          {viewLevel === 'trust' && renderTrustLevel()}
          {viewLevel === 'specialty' && renderSpecialtyLevel()}
          {viewLevel === 'consultant' && renderConsultantLevel()}
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="grid grid-cols-12 gap-6">
            {/* Scenarios Sidebar */}
            <div className="col-span-3">
              <div className="mb-4">
                <button
                  onClick={() => {
                    const newId = `scenario_${Date.now()}`;
                    setScenarios({
                      ...scenarios,
                      [newId]: {
                        id: newId,
                        name: 'New Scenario',
                        description: 'Custom growth scenario',
                        created: new Date().toISOString().split('T')[0],
                        timeHorizon: 5,
                        overallGrowth: 5,
                        specialtyAdjustments: {
                          ophthalmology: 5,
                          cardiology: 5,
                          orthopaedics: 5
                        }
                      }
                    });
                    setActiveScenario(newId);
                    setEditingScenario(newId);
                  }}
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
                {Object.values(scenarios).map(scenario => (
                  <ScenarioCard
                    key={scenario.id}
                    scenario={scenario}
                    isActive={activeScenario === scenario.id}
                    onSelect={setActiveScenario}
                    onEdit={setEditingScenario}
                    onDelete={(id) => {
                      const newScenarios = { ...scenarios };
                      delete newScenarios[id];
                      setScenarios(newScenarios);
                      if (activeScenario === id) {
                        setActiveScenario('baseline');
                      }
                    }}
                    onDuplicate={(id) => {
                      const original = scenarios[id];
                      const newId = `scenario_${Date.now()}`;
                      setScenarios({
                        ...scenarios,
                        [newId]: {
                          ...original,
                          id: newId,
                          name: `${original.name} (Copy)`,
                          created: new Date().toISOString().split('T')[0]
                        }
                      });
                    }}
                  />
                ))}
              </div>

              <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <AlertCircle className="text-blue-600 flex-shrink-0 mt-0.5" size={18} />
                  <div>
                    <div className="font-semibold text-blue-900 text-sm mb-1">Planning Insights</div>
                    <div className="text-xs text-blue-800 space-y-1">
                      <div>• Ophthalmology shows highest growth potential</div>
                      <div>• Staff recruitment should begin 18 months ahead</div>
                      <div>• Consider capacity expansion in Year 3</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="col-span-9">
              {viewMode === 'single' ? (
                <ProjectionView scenarioId={activeScenario} />
              ) : (
                <ComparisonView />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
