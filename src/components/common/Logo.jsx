import { Activity } from 'lucide-react';

export default function Logo({ size = 'default', showText = true, className = '' }) {
  const sizeClasses = {
    small: {
      container: 'w-10 h-10',
      icon: 24,
      text: 'text-xl',
      subtext: 'text-xs'
    },
    default: {
      container: 'w-14 h-14',
      icon: 28,
      text: 'text-2xl',
      subtext: 'text-sm'
    },
    large: {
      container: 'w-20 h-20',
      icon: 40,
      text: 'text-4xl',
      subtext: 'text-base'
    }
  };

  const config = sizeClasses[size] || sizeClasses.default;

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className={`${config.container} bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0`}>
        <Activity className="text-white" size={config.icon} />
      </div>
      
      {showText && (
        <div>
          <h1 className={`font-bold text-gray-900 ${config.text}`}>HOPS</h1>
          <p className={`text-gray-600 ${config.subtext} hidden sm:block`}>
            Hospital Operations Performance System
          </p>
        </div>
      )}
    </div>
  );
}