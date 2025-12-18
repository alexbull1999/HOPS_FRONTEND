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
    <section id="features" className="w-full px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-7xl mx-auto w-full">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 tracking-tight">
            Unlock your hospital's full potential
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto leading-relaxed font-light">
            Omnia brings together previously siloed data sources to provide unprecedented visibility 
            into hospital operations, helping you optimize performance and maximize funding.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div 
                key={index}
                className="card-hover p-6"
              >
                <div className="w-12 h-12 bg-primary-50 rounded-2xl flex items-center justify-center mb-4 shadow-xs">
                  <Icon className="w-6 h-6 text-primary-600" strokeWidth={2} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 tracking-tight">
                  {feature.title}
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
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