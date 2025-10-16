{/* PLACEHOLDER FOR HOME PAGE */}

import { Activity } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center">
              <Activity className="text-white" size={40} />
            </div>
          </div>
          
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Welcome to HOPS
          </h1>
          
          <p className="text-xl text-gray-600 mb-8">
            Hospital Operations Performance System
          </p>
          
          <p className="text-lg text-gray-700 max-w-2xl mx-auto mb-12">
            Transform your hospital's operational efficiency with real-time performance 
            monitoring, demand forecasting, and intelligent workforce planning.
          </p>
          
          <div className="flex gap-4 justify-center">
            <button className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors">
              Request Demo
            </button>
            <button className="px-8 py-3 bg-white text-gray-700 rounded-lg font-semibold border-2 border-gray-300 hover:border-gray-400 transition-colors">
              Learn More
            </button>
          </div>
        </div>
        
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Performance Monitoring
            </h3>
            <p className="text-gray-600">
              Real-time visibility into clinic utilization, DNA rates, and consultant productivity.
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Demand Forecasting
            </h3>
            <p className="text-gray-600">
              Plan capacity with confidence using intelligent scenario modeling.
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Job Planning
            </h3>
            <p className="text-gray-600">
              Optimize workforce allocation with data-driven insights.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}