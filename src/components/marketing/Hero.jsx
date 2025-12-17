import { ArrowRight, Play } from 'lucide-react';

export default function Hero() {
  return (
    <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center">
          {/* Announcement Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600"></span>
            </span>
            Trusted by NHS Trusts across the UK
          </div>
          
          {/* Main Heading */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Transform Hospital Operations with{' '}
            <span className="text-blue-600">Real-Time Intelligence</span>
          </h1>
          
          {/* Subheading */}
          <p className="text-xl text-gray-600 mb-10 max-w-3xl mx-auto leading-relaxed">
            Omnia brings together job planning, patient activity, and demand forecasting 
            data to help NHS Trusts optimize performance, reduce waiting times, and 
            deliver better patient care.
          </p>
          
          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="group px-8 py-4 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all flex items-center justify-center gap-2">
              Request a Demo
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="px-8 py-4 bg-white text-gray-700 rounded-lg font-semibold border-2 border-gray-200 hover:border-gray-300 transition-all flex items-center justify-center gap-2">
              <Play className="w-5 h-5" />
              Watch Overview (2 min)
            </button>
          </div>
          
          {/* Trust Indicators */}
          <div className="mt-16 pt-8 border-t border-gray-100">
            <p className="text-sm text-gray-500 mb-4">Already improving operations at:</p>
            <div className="flex flex-wrap justify-center items-center gap-8 opacity-60">
              {/* Placeholder for trust logos */}
              <div className="text-gray-400 font-semibold">Leeds Teaching Hospitals</div>
              <div className="text-gray-400 font-semibold">Guy's and St Thomas'</div>
              <div className="text-gray-400 font-semibold">Imperial College Healthcare</div>
              <div className="text-gray-400 font-semibold">Manchester University NHS</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}