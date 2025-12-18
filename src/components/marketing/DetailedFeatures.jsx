import { Activity, BarChart3, Calendar } from 'lucide-react';

export default function DetailedFeatures() {
  const features = [
    {
      icon: Activity,
      title: 'Real-Time Dashboard',
      description: 'Compare activity delivery to job plans in outpatients and theatres',
      details: [
        'Individual consultant-level analysis',
        'Specialty-level performance tracking',
        'Hospital-wide operational overview',
      ],
      color: 'blue',
    },
    {
      icon: BarChart3,
      title: 'Demand/Capacity Tracker',
      description: 'Track consultant-led activity and activity led by other clinical team members',
      details: [
        'Specialty-level capacity planning',
        'Hospital-level demand forecasting',
        'Resource utilization analytics',
      ],
      color: 'green',
    },
    {
      icon: Calendar,
      title: 'Scenario Planner',
      description: 'Multi-year forecasting tool for strategic planning',
      details: [
        'Adjustable staff numbers modeling',
        'Productivity level simulations',
        'Demand scenario planning',
      ],
      color: 'purple',
    },
  ];

  const colorConfig = {
    blue: {
      gradient: 'from-blue-500 to-blue-600',
      lightBg: 'bg-blue-50',
      lightText: 'text-blue-600',
      iconBg: 'bg-blue-100',
      checkBg: 'bg-blue-100',
      checkText: 'text-blue-600',
    },
    green: {
      gradient: 'from-green-500 to-green-600',
      lightBg: 'bg-green-50',
      lightText: 'text-green-600',
      iconBg: 'bg-green-100',
      checkBg: 'bg-green-100',
      checkText: 'text-green-600',
    },
    purple: {
      gradient: 'from-purple-500 to-purple-600',
      lightBg: 'bg-purple-50',
      lightText: 'text-purple-600',
      iconBg: 'bg-purple-100',
      checkBg: 'bg-purple-100',
      checkText: 'text-purple-600',
    },
  };

  return (
    <section className="w-full px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-7xl mx-auto w-full">
        {/* Section Header */}
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 tracking-tight">
            Powerful Features
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto leading-relaxed font-light">
            Everything you need to optimize hospital operations in one integrated platform
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:items-stretch">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            const colors = colorConfig[feature.color];
            
            return (
              <div 
                key={index}
                className="card overflow-hidden hover:shadow-xl transition-all duration-200 hover:-translate-y-1 flex flex-col h-full"
              >
                {/* Colored Header */}
                <div className={`bg-gradient-to-br ${colors.gradient} p-6 text-white flex flex-col`}>
                  <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-4 shadow-lg border border-white/30">
                    <Icon className="w-9 h-9 text-white" strokeWidth={2.5} />
                  </div>
                  <h3 className="text-xl font-bold mb-2 tracking-tight">
                    {feature.title}
                  </h3>
                  <p className="text-white/90 leading-relaxed text-sm min-h-[3rem]">
                    {feature.description}
                  </p>
                </div>

                {/* Details List */}
                <div className="p-6 flex-grow">
                  <ul className="space-y-3">
                    {feature.details.map((detail, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <div className={`flex-shrink-0 w-6 h-6 ${colors.checkBg} rounded-lg flex items-center justify-center mt-0.5`}>
                          <svg className={`w-4 h-4 ${colors.checkText}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                        <span className="text-gray-700 leading-relaxed">
                          {detail}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
