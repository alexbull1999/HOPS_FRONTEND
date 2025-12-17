import { Upload, Zap, LineChart, Rocket } from 'lucide-react';

export default function HowItWorks() {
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
    <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            From data to decisions in minutes
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Omnia streamlines the entire process of performance management, 
            turning months of manual analysis into real-time insights.
          </p>
        </div>

        <div className="relative">
          {/* Connection line for desktop */}
          <div className="hidden lg:block absolute top-20 left-32 right-32 h-0.5 bg-gray-300"></div>
          
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 relative">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div key={index} className="relative">
                  {/* Step number */}
                  <div className="flex justify-center lg:justify-start mb-4">
                    <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-lg">
                      {index + 1}
                    </div>
                  </div>
                  
                  {/* Card */}
                  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center lg:text-left">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto lg:mx-0 mb-4">
                      <Icon className="w-6 h-6 text-blue-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      {step.title}
                    </h3>
                    <p className="text-gray-600">
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dashboard Preview */}
        <div className="mt-16 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-8 lg:p-12 text-center text-white">
          <h3 className="text-2xl font-bold mb-4">
            See Omnia in action
          </h3>
          <p className="text-lg mb-8 text-blue-100 max-w-2xl mx-auto">
            Watch how Guy's and St Thomas' NHS Foundation Trust saved £3.2M annually 
            and reduced outpatient waiting times by 18% using Omnia.
          </p>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-8 max-w-3xl mx-auto">
            <div className="aspect-video bg-black/20 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <div className="w-0 h-0 border-l-[20px] border-l-white border-y-[12px] border-y-transparent ml-1"></div>
                </div>
                <p className="text-sm text-blue-100">Click to play case study video</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}