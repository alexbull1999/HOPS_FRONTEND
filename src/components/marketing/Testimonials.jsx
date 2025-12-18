import { Quote } from 'lucide-react';

export default function Testimonials() {
  const testimonials = [
    {
      name: 'St. Thomas\' Hospital',
      role: 'NHS Foundation Trust',
      quote:
        'Omnia gives our clinical leaders a single, trusted view to make faster, better decisions.',
      logo: '/tbd.png',
      image: '/tbd.jpg',
    },
    {
      name: 'Imperial College Healthcare',
      role: 'NHS Trust',
      quote:
        'The clarity on job plans versus actual activity has been a game-changer for accountability.',
      logo: '/tbd.png',
      image: '/tbd.jpg',
    },
    {
      name: 'Cardiff & Vale UHB',
      role: 'University Health Board',
      quote:
        'We finally have the data foundation to plan capacity with confidence.',
      logo: '/logos/tbd.png',
      image: '/team/tbd.jpg',
    },
  ];

  return (
    <section className="w-full px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-7xl mx-auto w-full">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 tracking-tight">What our partners say</h2>
          <p className="text-lg text-gray-600 font-light">Early feedback from clinical and operational leaders</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <div key={i} className="bg-gray-50 rounded-2xl p-6 border border-gray-200 shadow-xs hover:shadow-md transition-all duration-200">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200">
                  <img src={t.image} alt={t.name} className="w-full h-full object-cover" />
                </div>
                <div className="">
                  <div className="font-semibold text-gray-900 text-sm">{t.name}</div>
                  <div className="text-xs text-gray-600">{t.role}</div>
                </div>
                <img src={t.logo} alt="logo" className="h-6 ml-auto w-auto object-contain" />
              </div>
              <div className="relative">
                <Quote className="w-5 h-5 text-primary-600 absolute -top-2 -left-2" strokeWidth={2} />
                <p className="text-sm text-gray-700 pl-5 leading-relaxed">{`"${t.quote}"`}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
