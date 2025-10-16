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
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">Pricing</h2>
          <p className="text-gray-600">Transparent tiers. We'll tailor a package to your trust.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {tiers.map((tier, i) => (
            <div
              key={i}
              className={`rounded-2xl border p-8 ${
                tier.highlighted
                  ? 'bg-gradient-to-b from-blue-50 to-white border-blue-200 shadow'
                  : 'bg-white border-gray-200'
              }`}
            >
              <div className="flex items-baseline justify-between mb-4">
                <h3 className="text-xl font-semibold text-gray-900">{tier.name}</h3>
                <div className="text-blue-700 font-semibold">{tier.price}</div>
              </div>
              <p className="text-gray-600 mb-6">{tier.desc}</p>
              <ul className="space-y-3 text-gray-700">
                {tier.features.map((f, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1 h-2 w-2 rounded-full bg-blue-600"></span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <button className="mt-8 w-full rounded-lg bg-blue-600 text-white py-2.5 font-medium hover:bg-blue-700">
                Contact for details
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
