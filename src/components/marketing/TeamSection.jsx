import { Users, Award } from 'lucide-react';

export default function TeamSection() {
  return (
    <section className="w-full px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-7xl mx-auto w-full">
        {/* Team Section */}
        <div className="bg-gray-50 rounded-3xl p-8 lg:p-10">
          <div className="text-center mb-10">
            <div className="flex items-center justify-center gap-3 mb-6">
              <Users className="w-7 h-7 text-primary-600" strokeWidth={2} />
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight">Built by healthcare insiders</h2>
            </div>
            
            <p className="text-lg text-gray-600 max-w-3xl mx-auto leading-relaxed font-light">
              Omnia was created by a team that deeply understands NHS operations and the challenges 
              facing hospital management today.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-200">
              <div className="flex flex-col items-center text-center">
                {/* Placeholder for Ronan's headshot */}
                <div className="w-24 h-24 bg-gray-200 rounded-full mb-4 overflow-hidden ring-4 ring-white shadow-md">
                  <img 
                    src="/team/ronan-llyr.jpg" 
                    alt="Ronan Llyr"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center text-gray-400"><Users size={28} /></div>';
                    }}
                  />
                </div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Ronan Llyr</h4>
                <p className="text-sm text-gray-600 mb-4">Former NHS Doctor & BCG Project Leader in Healthcare Practice</p>
                {/* Logo badges */}
                <div className="flex flex-col items-center gap-4">
                  <img src="/logos/nhs.png" alt="NHS" className="h-8 w-auto object-contain opacity-100 transition-opacity" />
                  <img src="/logos/bcg.png" alt="BCG" className="h-8 w-auto object-contain opacity-100 transition-opacity" />
                  <img src="/logos/oxford.png" alt="Oxford University" className="h-8 w-auto object-contain opacity-100 transition-opacity" />
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-200">
              <div className="flex flex-col items-center text-center">
                {/* Placeholder for Alexander's headshot */}
                <div className="w-24 h-24 bg-gray-200 rounded-full mb-4 overflow-hidden ring-4 ring-white shadow-md">
                  <img 
                    src="/team/alexander-bull.jpg" 
                    alt="Alexander Bull"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center text-gray-400"><Users size={28} /></div>';
                    }}
                  />
                </div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Alexander Harrison Bull</h4>
                <p className="text-sm text-gray-600 mb-4">Former BCG Consultant & MSc in Computer Science from Imperial</p>
                {/* Logo badges */}
                <div className="flex flex-col items-center gap-4">
                  <img src="/logos/bcg.png" alt="BCG" className="h-8 w-auto object-contain opacity-100 transition-opacity" />
                  <img src="/logos/imperial.png" alt="Imperial College London" className="h-7 w-auto object-contain opacity-100 transition-opacity" />
                  <img src="/logos/cambridge.png" alt="Cambridge University" className="h-8 w-auto object-contain opacity-100 transition-opacity" />
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-200">
              <div className="flex flex-col items-center text-center">
                {/* Placeholder for Rob's headshot */}
                <div className="w-24 h-24 bg-gray-200 rounded-full mb-4 overflow-hidden ring-4 ring-white shadow-md">
                  <img 
                    src="/team/rob-lovegrove.jpg" 
                    alt="Rob Lovegrove"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center text-gray-400"><Users size={28} /></div>';
                    }}
                  />
                </div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Rob Lovegrove</h4>
                <p className="text-sm text-gray-600 mb-4">Former NHS Doctor & MSc in Computer Science from Imperial</p>
                {/* Logo badges */}
                <div className="flex flex-col items-center gap-4">
                  <img src="/logos/nhs.png" alt="NHS" className="h-8 w-auto object-contain opacity-100 transition-opacity" />
                  <img src="/logos/imperial.png" alt="Imperial College London" className="h-7 w-auto object-contain opacity-100 transition-opacity" />
                  <img src="/logos/cardiff.png" alt="Cardiff University" className="h-8 w-auto object-contain opacity-100 transition-opacity" />
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-8 flex items-center justify-center gap-3 text-primary-700">
            <Award className="w-6 h-6" strokeWidth={2} />
            <p className="text-base font-semibold">
              Combined 10+ years of NHS and healthcare consulting experience
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
