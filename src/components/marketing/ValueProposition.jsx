import { Sparkles, Zap } from 'lucide-react';

export default function ValueProposition() {
  return (
    <section className="w-full px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-7xl mx-auto w-full">
        {/* Main Value Prop */}
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6 tracking-tight max-w-4xl mx-auto leading-tight">
            An integrated tool which connects key operational datasets to drive{' '}
            <span className="text-gradient">actionable insights</span>
          </h2>
        </div>

        {/* Additional Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {/* GenAI Powered */}
          <div className="bg-gradient-to-br from-purple-50 to-white p-6 rounded-3xl border border-purple-100 shadow-sm hover:shadow-lg transition-all duration-200">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-xs">
                <Sparkles className="w-6 h-6 text-purple-600" strokeWidth={2} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-2 tracking-tight">
                  GenAI Powered Insights
                </h3>
                <p className="text-gray-600 leading-relaxed text-sm">
                  Leverage advanced AI to automatically identify patterns, anomalies, and 
                  opportunities for improvement across your operational data.
                </p>
              </div>
            </div>
          </div>

          {/* Real-time Data */}
          <div className="bg-gradient-to-br from-blue-50 to-white p-6 rounded-3xl border border-blue-100 shadow-sm hover:shadow-lg transition-all duration-200">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-xs">
                <Zap className="w-6 h-6 text-blue-600" strokeWidth={2} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-2 tracking-tight">
                  Real-Time Data
                </h3>
                <p className="text-gray-600 leading-relaxed text-sm">
                  Access up-to-the-minute performance metrics and operational insights 
                  to make informed decisions when they matter most.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
