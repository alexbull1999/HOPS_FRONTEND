import { TrendingUp, PoundSterling, Target } from 'lucide-react';

export default function KeyBenefits() {
  const benefits = [
    {
      icon: TrendingUp,
      title: 'Enhanced Productivity',
      description: 'Through greater delivery of job planned sessions, and increased utilisation',
      metric: '10-20%',
      metricLabel: 'uplift in patients seen',
      color: 'green',
      gradient: 'from-green-50 to-white',
      borderColor: 'border-green-100',
      iconBg: 'bg-green-50',
      iconColor: 'text-green-600',
      metricBg: 'bg-green-100',
      metricText: 'text-green-700',
    },
    {
      icon: PoundSterling,
      title: 'Reduced Staff Costs',
      description: 'Through a reduction in spend on additional shifts and temporary staff',
      metric: '20%',
      metricLabel: 'reduction in non-substantive spend',
      color: 'blue',
      gradient: 'from-blue-50 to-white',
      borderColor: 'border-blue-100',
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-600',
      metricBg: 'bg-blue-100',
      metricText: 'text-blue-700',
    },
    {
      icon: Target,
      title: 'Optimised Planning',
      description: 'By better aligning team capacity with planned activity levels',
      metric: 'Improved',
      metricLabel: 'delivery of activity plans',
      color: 'purple',
      gradient: 'from-purple-50 to-white',
      borderColor: 'border-purple-100',
      iconBg: 'bg-purple-50',
      iconColor: 'text-purple-600',
      metricBg: 'bg-purple-100',
      metricText: 'text-purple-700',
    },
  ];

  return (
    <section className="w-full px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-7xl mx-auto w-full">
        {/* Section Header */}
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 tracking-tight">
            Key Benefits
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto leading-relaxed font-light">
            Deliver measurable improvements across productivity, costs, and planning
          </p>
        </div>

        {/* Benefits Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <div 
                key={index}
                className={`bg-gradient-to-br ${benefit.gradient} p-8 rounded-3xl border ${benefit.borderColor} shadow-sm hover:shadow-xl transition-all duration-200 hover:-translate-y-1`}
              >
                {/* Icon */}
                <div className={`w-14 h-14 ${benefit.iconBg} rounded-2xl flex items-center justify-center mb-5 shadow-xs`}>
                  <Icon className={`w-7 h-7 ${benefit.iconColor}`} strokeWidth={2} />
                </div>

                {/* Title */}
                <h3 className="text-xl font-bold text-gray-900 mb-3 tracking-tight">
                  {benefit.title}
                </h3>

                {/* Description */}
                <p className="text-gray-600 mb-5 leading-relaxed text-sm">
                  {benefit.description}
                </p>

                {/* Metric Badge */}
                <div className={`inline-flex flex-col ${benefit.metricBg} rounded-2xl px-5 py-3 shadow-xs`}>
                  <div className={`text-2xl font-bold ${benefit.metricText} mb-1`}>
                    {benefit.metric}
                  </div>
                  <div className={`text-xs font-semibold ${benefit.metricText} opacity-80`}>
                    {benefit.metricLabel}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
