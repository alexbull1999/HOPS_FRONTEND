export default function Pricing() {
  const tiers = [
    {
      name: 'Starter',
      price: 'Contact us',
      desc: 'Ideal for pilots in a single specialty',
      features: ['Up to 10 users', 'Core performance dashboard', 'Email support'],
    },
    {
      name: 'Professional',
      price: 'Contact us',
      desc: 'For full trust rollouts',
      features: [
        'Unlimited users',
        'All dashboards & upload tools',
        'Priority support',
      ],
      highlighted: true,
    },
    {
      name: 'Enterprise',
      price: 'Let\'s talk',
      desc: 'For multi-site organisations with custom needs',
      features: ['Custom onboarding', 'SSO & advanced security', 'Dedicated success manager'],
    },
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 tracking-tight">Pricing</h2>
          <p className="text-lg text-gray-600 font-light">Transparent tiers. We'll tailor a package to your trust.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {tiers.map((tier, i) => (
            <div
              key={i}
              className="card-hover p-8 relative"
            >
              {/* Popular Badge for Professional tier */}
              {tier.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-md">
                    Most Popular
                  </div>
                </div>
              )}
              
              <div className="mb-6">
                <h3 className="text-2xl font-bold text-gray-900 tracking-tight">{tier.name}</h3>
              </div>
              <p className="text-gray-600 mb-8 leading-relaxed">{tier.desc}</p>
              <ul className="space-y-4 text-gray-700 mb-8">
                {tier.features.map((f, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="mt-1.5 h-2 w-2 rounded-full bg-primary-600 flex-shrink-0"></span>
                    <span className="leading-relaxed">{f}</span>
                  </li>
                ))}
              </ul>
              <button className="mt-auto w-full btn-primary">
                Contact for details
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
