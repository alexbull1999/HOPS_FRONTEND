import { 
    Activity, 
    TrendingUp, 
    Calendar, 
    PoundSterling,
    AlertCircle,
    LineChart 
  } from 'lucide-react';
  
  export default function Features() {
    const features = [
      {
        icon: Activity,
        title: 'Real-Time Performance Monitoring',
        description: 'Track clinic utilization, DNA rates, and consultant productivity with live dashboards that update as patient data flows in.'
      },
      {
        icon: PoundSterling,
        title: 'Financial Recovery & Optimization',
        description: 'Identify where trusts are over-delivering against job plans to claim additional NHS funding, or under-delivering to realize savings.'
      },
      {
        icon: TrendingUp,
        title: 'Intelligent Demand Forecasting',
        description: 'Build scenario-based 1 and 5 year plans to meet NHS requirements, with AI-powered predictions based on historical trends.'
      },
      {
        icon: Calendar,
        title: 'Smart Job Planning',
        description: 'Optimize consultant schedules and workforce allocation to match actual demand, reducing waste and improving patient access.'
      },
      {
        icon: AlertCircle,
        title: 'Proactive Issue Detection',
        description: 'Get alerts about capacity bottlenecks, unusual patterns, and performance outliers before they impact patient care.'
      },
      {
        icon: LineChart,
        title: 'Comprehensive Analytics',
        description: 'Drill down from trust-level metrics to individual consultant performance, with exportable reports for board meetings.'
      }
    ];
  
    return (
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Unlock your hospital's full potential
            </h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Omnia brings together previously siloed data sources to provide unprecedented visibility 
              into hospital operations, helping you optimize performance and maximize funding.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div 
                  key={index}
                  className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-lg transition-all hover:-translate-y-1"
                >
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }