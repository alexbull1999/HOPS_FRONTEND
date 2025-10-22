import { useState } from 'react';
import { ChevronRight, ChevronLeft, Calendar, TrendingUp, TrendingDown, Users, Activity, AlertCircle, X } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const App = () => {
  const [viewLevel, setViewLevel] = useState('trust');
  const [selectedSpecialty, setSelectedSpecialty] = useState(null);
  const [selectedConsultant, setSelectedConsultant] = useState(null);
  const [activeTab, setActiveTab] = useState('outpatients');
  const [dateRange, setDateRange] = useState('current');
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState(null);

  // Generate trend data for charts
  const generateTrendData = (baseline, variance, periods = 6) => {
    const months = ['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];
    return months.slice(-periods).map((month, idx) => ({
      month,
      actual: baseline * (1 + (Math.random() - 0.5) * 0.1 + (variance / 100) * (idx / periods)),
      target: baseline,
      benchmark: baseline * 1.05
    }));
  };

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

  const MetricCard = ({ label, actual, target, variance, metricType, size = 'normal', onClick }) => {
    const colorClass = getStatusColor(variance, metricType);
    
    return (
      <div 
        onClick={onClick}
        className={`bg-white border border-gray-200 rounded-lg ${size === 'small' ? 'p-3' : 'p-4'} ${onClick ? 'cursor-pointer hover:shadow-lg hover:border-blue-300 transition-all' : ''}`}
      >
        <div className="text-sm text-gray-600 mb-2">{label}</div>
        <div className="flex items-end justify-between">
          <div>
            <div className={`${size === 'small' ? 'text-2xl' : 'text-3xl'} font-bold text-gray-900`}>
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

    const trendData = generateTrendData(
      metric.actual,
      metric.variance,
      dateRange === 'last3months' ? 3 : dateRange === 'last6months' ? 6 : 6
    );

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
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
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
                  <>This metric is significantly above target and requires immediate attention. Consider implementing corrective measures.</>
                ) : metric.variance > 10 ? (
                  <>This metric is moderately above target. Monitor closely and plan interventions if trend continues.</>
                ) : metric.variance < -10 ? (
                  <>This metric is performing well below target/benchmark. Excellent performance - consider sharing best practices.</>
                ) : (
                  <>This metric is within acceptable range. Continue current practices and monitor for any changes.</>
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
    
    const generateInsights = () => {
      const metrics = selectedConsultant.metrics;
      const insights = [];
      
      const firstMetric = metrics[metricKeys[0]];
      if (firstMetric.variance < -5) {
        insights.push(`${getMetricLabel(metricKeys[0], activeTab)} running ${Math.abs(firstMetric.variance).toFixed(1)}% below plan - consider job plan review`);
      } else if (firstMetric.variance > 5) {
        insights.push(`${getMetricLabel(metricKeys[0], activeTab)} exceeding plan by ${firstMetric.variance.toFixed(1)}% - strong performance`);
      }
      
      metricKeys.forEach(key => {
        const metric = metrics[key];
        if (['dnaRate', 'hicRate', 'picRate', 'cancellations', 'lateStarts', 'earlyFinish'].includes(key) && metric.variance > 40) {
          insights.push(`${getMetricLabel(key, activeTab)} significantly elevated - investigate and implement corrective actions`);
        }
      });
      
      const excellentMetrics = metricKeys.filter(key => {
        const metric = metrics[key];
        const lowerIsBetter = ['dnaRate', 'hicRate', 'picRate', 'cancellations', 'lateStarts', 'earlyFinish'];
        return lowerIsBetter.includes(key) ? metric.variance < -15 : false;
      });
      
      if (excellentMetrics.length > 0) {
        insights.push(`Excellent performance in ${excellentMetrics.map(k => getMetricLabel(k, activeTab).toLowerCase()).join(', ')}`);
      }
      
      if (insights.length === 0) {
        insights.push('Performance generally in line with targets');
      }
      
      return insights;
    };
    
    const insights = generateInsights();
    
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
              {insights.map((insight, idx) => (
                <div key={idx}>• {insight}</div>
              ))}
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
        
        <div className="grid grid-cols-2 gap-6">
          <div className="bg-white border border-gray-200 rounded-lg p-5">
            <h4 className="font-bold text-gray-900 mb-4">Job Plan vs Actual</h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center pb-2 border-b">
                <span className="text-sm text-gray-600">
                  {activeTab === 'outpatients' ? 'Outpatient Clinics (weekly)' : 'Theatre Sessions (weekly)'}
                </span>
                <span className="font-semibold">
                  {activeTab === 'outpatients' ? '2.5 planned / 2.1 actual' : '1.88 planned / 1.75 actual'}
                </span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b">
                <span className="text-sm text-gray-600">Working weeks per year</span>
                <span className="font-semibold">42 weeks</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b">
                <span className="text-sm text-gray-600">Direct Clinical Care PAs</span>
                <span className="font-semibold">7.5</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">SPA allocation</span>
                <span className="font-semibold">2.5</span>
              </div>
            </div>
          </div>
          
          <div className="bg-white border border-gray-200 rounded-lg p-5">
            <h4 className="font-bold text-gray-900 mb-4">Trend Analysis (Last 6 Months)</h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center pb-2 border-b">
                <span className="text-sm text-gray-600">
                  {activeTab === 'outpatients' ? 'Clinics' : 'Sessions'} trend
                </span>
                <span className={`font-semibold flex items-center gap-1 ${
                  selectedConsultant.metrics[metricKeys[0]].variance < 0 ? 'text-amber-600' : 'text-emerald-600'
                }`}>
                  {selectedConsultant.metrics[metricKeys[0]].variance < 0 ? (
                    <><TrendingDown size={16} /> Declining</>
                  ) : (
                    <><TrendingUp size={16} /> Improving</>
                  )}
                </span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b">
                <span className="text-sm text-gray-600">
                  {activeTab === 'outpatients' ? 'DNA rate' : 'Cancellation rate'} trend
                </span>
                <span className={`font-semibold flex items-center gap-1 ${
                  selectedConsultant.metrics[metricKeys[3]].variance > 20 ? 'text-red-600' : 'text-emerald-600'
                }`}>
                  {selectedConsultant.metrics[metricKeys[3]].variance > 20 ? (
                    <><TrendingUp size={16} /> Increasing</>
                  ) : (
                    <><TrendingDown size={16} /> Stable</>
                  )}
                </span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b">
                <span className="text-sm text-gray-600">
                  {activeTab === 'outpatients' ? 'Patients per clinic' : 'Patients per session'}
                </span>
                <span className="text-emerald-600 font-semibold flex items-center gap-1">
                  <TrendingUp size={16} /> Stable
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Overall performance</span>
                <span className={`font-semibold ${
                  insights.some(i => i.includes('significantly elevated')) ? 'text-red-600' : 
                  insights.some(i => i.includes('strong performance')) ? 'text-emerald-600' : 
                  'text-amber-600'
                }`}>
                  {insights.some(i => i.includes('significantly elevated')) ? 'Needs attention' :
                   insights.some(i => i.includes('strong performance')) ? 'Strong' :
                   'On track'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const DateRangeFilter = () => (
    <div className="relative">
      <button
        onClick={() => setShowDateFilter(!showDateFilter)}
        className="flex items-center gap-2 text-sm text-gray-600 bg-gray-100 px-3 py-2 rounded-lg hover:bg-gray-200 transition-colors"
      >
        <Calendar size={16} />
        {dateRange === 'current' && 'Aug 2025'}
        {dateRange === 'last3months' && 'Last 3 Months'}
        {dateRange === 'last6months' && 'Last 6 Months'}
        {dateRange === 'ytd' && 'Year to Date'}
      </button>
      
      {showDateFilter && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-20">
          <button
            onClick={() => { setDateRange('current'); setShowDateFilter(false); }}
            className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${dateRange === 'current' ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-700'}`}
          >
            Current Month (Aug 2025)
          </button>
          <button
            onClick={() => { setDateRange('last3months'); setShowDateFilter(false); }}
            className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${dateRange === 'last3months' ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-700'}`}
          >
            Last 3 Months
          </button>
          <button
            onClick={() => { setDateRange('last6months'); setShowDateFilter(false); }}
            className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${dateRange === 'last6months' ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-700'}`}
          >
            Last 6 Months
          </button>
          <button
            onClick={() => { setDateRange('ytd'); setShowDateFilter(false); }}
            className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${dateRange === 'ytd' ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-700'}`}
          >
            Year to Date
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {selectedMetric && (
        <MetricTrendModal 
          metric={selectedMetric} 
          onClose={() => setSelectedMetric(null)} 
        />
      )}

      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <Activity className="text-white" size={24} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">HOPS</h1>
                <p className="text-xs text-gray-500">Hospital Operations Performance System</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => {
                    setActiveTab('outpatients');
                    setViewLevel('trust');
                    setSelectedSpecialty(null);
                    setSelectedConsultant(null);
                  }}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    activeTab === 'outpatients'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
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
                    activeTab === 'theatres'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Theatres
                </button>
              </div>
              
              <DateRangeFilter />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <span className={viewLevel === 'trust' ? 'font-semibold text-gray-900' : 'cursor-pointer hover:text-gray-900'} onClick={() => setViewLevel('trust')}>
            Trust
          </span>
          {viewLevel !== 'trust' && (
            <>
              <ChevronRight size={16} />
              <span className={viewLevel === 'specialty' ? 'font-semibold text-gray-900' : 'cursor-pointer hover:text-gray-900'} onClick={() => setViewLevel('specialty')}>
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

      <div className="max-w-7xl mx-auto px-6 py-6">
        {viewLevel === 'trust' && renderTrustLevel()}
        {viewLevel === 'specialty' && renderSpecialtyLevel()}
        {viewLevel === 'consultant' && renderConsultantLevel()}
      </div>
    </div>
  );
};

export default App;