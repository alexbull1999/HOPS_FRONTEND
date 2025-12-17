import { CheckCircle, Users, Award } from 'lucide-react';

export default function Benefits() {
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
    <section className="py-24 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Why leading NHS Trusts choose Omnia
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Beyond traditional performance management, Omnia delivers tangible financial 
            and operational benefits that transform hospital operations.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
          {benefits.map((benefit, index) => (
            <div key={index} className="bg-gradient-to-br from-blue-50 to-white p-8 rounded-2xl border border-blue-100">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">{benefit.title}</h3>
              <ul className="space-y-4">
                {benefit.points.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Team Section */}
        <div id="team" className="bg-gray-50 rounded-2xl p-10 lg:p-14 scroll-mt-20">
          <div className="flex items-center gap-2 mb-6">
            <Users className="w-6 h-6 text-blue-600" />
            <h3 className="text-2xl md:text-3xl font-semibold text-gray-900">Built by healthcare insiders</h3>
          </div>
          
          <p className="text-lg md:text-xl text-gray-700 mb-10">
            Omnia was created by a team that deeply understands NHS operations and the challenges 
            facing hospital management today.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
            <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm">
              <div className="flex flex-col items-center text-center">
                {/* Placeholder for Ronan's headshot */}
                <div className="w-32 h-32 md:w-36 md:h-36 bg-gray-200 rounded-full mb-5 overflow-hidden ring-2 ring-white shadow">
                  <img 
                    src="/team/ronan-llyr.jpg" 
                    alt="Ronan Llyr"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center text-gray-400"><Users size={32} /></div>';
                    }}
                  />
                </div>
                <h4 className="text-2xl font-semibold text-gray-900 mb-2">Ronan Llyr</h4>
                <p className="text-base md:text-lg text-gray-600 mb-4">Former NHS Doctor & BCG Project Leader in Healthcare Practice</p>
                {/* Logo badges */}
                <div className="flex flex-col items-center gap-4">
                  <img src="/logos/nhs.png" alt="NHS" className="h-10 md:h-12 w-auto object-contain opacity-100 transition-opacity" />
                  <img src="/logos/bcg.png" alt="BCG" className="h-10 md:h-12 w-auto object-contain opacity-100 transition-opacity" />
                  <img src="/logos/oxford.png" alt="Oxford University" className="h-10 md:h-12 w-auto object-contain opacity-100 transition-opacity" />
                </div>
              </div>
            </div>
            
            <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm">
              <div className="flex flex-col items-center text-center">
                {/* Placeholder for Alexander's headshot */}
                <div className="w-32 h-32 md:w-36 md:h-36 bg-gray-200 rounded-full mb-5 overflow-hidden ring-2 ring-white shadow">
                  <img 
                    src="/team/alexander-bull.jpg" 
                    alt="Alexander Bull"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center text-gray-400"><Users size={32} /></div>';
                    }}
                  />
                </div>
                <h4 className="text-2xl font-semibold text-gray-900 mb-2">Alexander Harrison Bull</h4>
                <p className="text-base md:text-lg text-gray-600 mb-4">Former BCG Consultant & MSc in Computer Science from Imperial</p>
                {/* Logo badges */}
                <div className="flex flex-col items-center gap-4">
                  <img src="/logos/bcg.png" alt="BCG" className="h-10 md:h-12 w-auto object-contain opacity-100 transition-opacity" />
                  <img src="/logos/imperial.png" alt="Imperial College London" className="h-10 md:h-12 w-auto object-contain opacity-100 transition-opacity" />
                  <img src="/logos/cambridge.png" alt="Cambridge University" className="h-10 md:h-12 w-auto object-contain opacity-100 transition-opacity" />
                </div>
              </div>
            </div>
            
            <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm">
              <div className="flex flex-col items-center text-center">
                {/* Placeholder for Rob's headshot */}
                <div className="w-32 h-32 md:w-36 md:h-36 bg-gray-200 rounded-full mb-5 overflow-hidden ring-2 ring-white shadow">
                  <img 
                    src="/team/rob-lovegrove.jpg" 
                    alt="Rob Lovegrove"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center text-gray-400"><Users size={32} /></div>';
                    }}
                  />
                </div>
                <h4 className="text-2xl font-semibold text-gray-900 mb-2">Rob Lovegrove</h4>
                <p className="text-base md:text-lg text-gray-600 mb-4">Former NHS Doctor & MSc in Computer Science from Imperial</p>
                {/* Logo badges */}
                <div className="flex flex-col items-center gap-4">
                  <img src="/logos/nhs.png" alt="NHS" className="h-10 md:h-12 w-auto object-contain opacity-100 transition-opacity" />
                  <img src="/logos/imperial.png" alt="Imperial College London" className="h-10 md:h-12 w-auto object-contain opacity-100 transition-opacity" />
                  <img src="/logos/cardiff.png" alt="Cardiff University" className="h-10 md:h-12 w-auto object-contain opacity-100 transition-opacity" />
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-10 flex items-center gap-2 text-blue-600">
            <Award className="w-5 h-5" />
            <p className="text-base md:text-lg font-medium">
              Combined 10+ years of NHS and healthcare consulting experience
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}