import { CheckCircle } from 'lucide-react';

export default function BenefitsCards() {
  const benefits = [
    {
      title: 'Maximize NHS Funding',
      points: [
        'Identify services over-delivering against job plans',
        'Claim additional funding from NHS England',
        'Typical trust identifies £2-5M in unclaimed activity'
      ]
    },
    {
      title: 'Reduce Operational Waste',
      points: [
        'Spot underutilized clinics and resources',
        'Reallocate capacity to high-demand areas',
        'Reduce agency spend through better planning'
      ]
    },
    {
      title: 'Meet NHS Planning Requirements',
      points: [
        'Generate evidence-based 1 and 5 year plans',
        'Model multiple demand scenarios',
        'Demonstrate planning capability to regulators'
      ]
    }
  ];

  return (
    <section className="w-full px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-7xl mx-auto w-full">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6 tracking-tight">
            Why leading NHS Trusts choose Omnia
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto leading-relaxed font-light">
            Beyond traditional performance management, Omnia delivers tangible financial 
            and operational benefits that transform hospital operations.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {benefits.map((benefit, index) => (
            <div key={index} className="bg-gradient-to-br from-primary-50 to-white p-8 rounded-3xl border border-primary-100 shadow-sm hover:shadow-lg transition-all duration-200">
              <h3 className="text-2xl font-bold text-gray-900 mb-6 tracking-tight">{benefit.title}</h3>
              <ul className="space-y-4">
                {benefit.points.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" strokeWidth={2.5} />
                    <span className="text-gray-700 leading-relaxed">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
