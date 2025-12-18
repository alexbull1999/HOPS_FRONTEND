import { Upload, Zap, LineChart, Rocket } from 'lucide-react';

export default function HowItWorksSteps() {
  const steps = [
    {
      icon: Upload,
      title: 'Connect Your Data',
      description: 'Securely upload job planning, EPR, and demand forecasting data through our encrypted portal. We support all major NHS systems.',
    },
    {
      icon: Zap,
      title: 'Automatic Processing',
      description: 'Omnia intelligently combines your data sources, validates accuracy, and identifies patterns using advanced analytics.',
    },
    {
      icon: LineChart,
      title: 'Get Instant Insights',
      description: 'Access interactive dashboards showing performance metrics, financial opportunities, and operational bottlenecks.',
    },
    {
      icon: Rocket,
      title: 'Take Action',
      description: 'Export reports for board meetings, create evidence-based plans, and track improvements over time.',
    }
  ];

  return (
    <section className="w-full px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-7xl mx-auto w-full">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 tracking-tight">
            From data to decisions in minutes
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto leading-relaxed font-light">
            Omnia streamlines the entire process of performance management, 
            turning months of manual analysis into real-time insights.
          </p>
        </div>

        <div className="relative">
          {/* Connection line for desktop */}
          <div className="hidden lg:block absolute top-20 left-32 right-32 h-0.5 bg-gradient-to-r from-primary-200 via-primary-300 to-primary-200"></div>
          
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 relative lg:items-stretch">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div key={index} className="relative flex flex-col">
                  {/* Step number */}
                  <div className="flex justify-center lg:justify-start mb-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-primary-700 text-white rounded-2xl flex items-center justify-center font-bold text-base shadow-md">
                      {index + 1}
                    </div>
                  </div>
                  
                  {/* Card */}
                  <div className="card-hover p-6 text-center lg:text-left flex-grow flex flex-col">
                    <div className="w-12 h-12 bg-primary-50 rounded-2xl flex items-center justify-center mx-auto lg:mx-0 mb-4 shadow-xs flex-shrink-0">
                      <Icon className="w-6 h-6 text-primary-600" strokeWidth={2} />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2 tracking-tight">
                      {step.title}
                    </h3>
                    <p className="text-sm text-gray-600 leading-relaxed flex-grow">
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
