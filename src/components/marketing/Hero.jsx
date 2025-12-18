import { ArrowRight, Play } from 'lucide-react';

export default function Hero() {
  return (
    <section className="w-full px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-7xl mx-auto w-full">
        <div className="text-center">
          {/* Announcement Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-50 text-primary-700 rounded-full text-sm font-medium mb-8 shadow-xs">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-600"></span>
            </span>
            Trusted by NHS Trusts across the UK
          </div>
          
          {/* Main Heading */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight tracking-tight">
            Transform Hospital Operations with{' '}
            <span className="text-gradient">Real-Time Intelligence</span>
          </h1>
          
          {/* Subheading */}
          <p className="text-lg sm:text-xl text-gray-600 mb-10 max-w-3xl mx-auto leading-relaxed font-light">
            Omnia brings together job planning, patient activity, and demand forecasting 
            data to help NHS Trusts optimize performance, reduce waiting times, and 
            deliver better patient care.
          </p>
          
          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button className="group btn-primary flex items-center gap-2">
              Request a Demo
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-200" />
            </button>
            <button className="btn-secondary flex items-center gap-2">
              <Play className="w-5 h-5" />
              Watch Overview (2 min)
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}