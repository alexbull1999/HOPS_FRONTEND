import { Database, Lightbulb, LineChart } from 'lucide-react';

export default function ProductDescription() {
  const capabilities = [
    {
      icon: Database,
      title: 'Integrates Data from Disparate Sources',
      description: 'Job plans, outpatients and theatres activity data, demand/activity plans',
      iconColor: 'text-primary-600',
      iconBg: 'bg-primary-50',
    },
    {
      icon: Lightbulb,
      title: 'Identifies Opportunities for Improvement',
      description: 'Across productivity, staff costs, and demand/capacity planning',
      iconColor: 'text-amber-600',
      iconBg: 'bg-amber-50',
    },
    {
      icon: LineChart,
      title: 'Enables Longer-Term Scenario Planning',
      description: 'Based on adjustments to team size, productivity levels, and demand levels',
      iconColor: 'text-emerald-600',
      iconBg: 'bg-emerald-50',
    },
  ];

  return (
    <section className="w-full px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-7xl mx-auto w-full">
        {/* Section Header */}
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 tracking-tight">
            How Omnia Works
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto leading-relaxed font-light">
            A comprehensive platform that transforms fragmented operational data into strategic insights
          </p>
        </div>

        {/* Capabilities */}
        <div className="space-y-6 max-w-5xl mx-auto">
          {capabilities.map((capability, index) => {
            const Icon = capability.icon;
            return (
              <div 
                key={index}
                className="card-hover p-8 flex items-start gap-6"
              >
                {/* Icon */}
                <div className={`flex-shrink-0 w-14 h-14 ${capability.iconBg} rounded-2xl flex items-center justify-center shadow-xs`}>
                  <Icon className={`w-7 h-7 ${capability.iconColor}`} strokeWidth={2} />
                </div>

                {/* Content */}
                <div className="flex-grow">
                  <h3 className="text-xl font-bold text-gray-900 mb-2 tracking-tight">
                    {capability.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {capability.description}
                  </p>
                </div>

                {/* Step Number */}
                <div className="flex-shrink-0 w-10 h-10 bg-gray-100 rounded-2xl flex items-center justify-center">
                  <span className="text-xl font-bold text-gray-400">
                    {index + 1}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
