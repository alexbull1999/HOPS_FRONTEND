export default function Logo({ size = 'default', showText = true, className = '' }) {
  const sizeClasses = {
    small: {
      logo: 'h-14',
      text: 'text-xl',
      subtext: 'text-xs'
    },
    default: {
      logo: 'h-18',
      text: 'text-2xl',
      subtext: 'text-sm'
    },
    large: {
      logo: 'h-24',
      text: 'text-4xl',
      subtext: 'text-base'
    }
  };

  const config = sizeClasses[size] || sizeClasses.default;

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <img 
        src="/logos/Omnia Option 1 No Name.png" 
        alt="Omnia" 
        className={`${config.logo} w-auto object-contain flex-shrink-0`}
      />
      
      {showText && (
        <div>
          <h1 className={`font-bold text-gray-900 ${config.text}`}>Omnia</h1>
          <p className={`text-gray-600 ${config.subtext} hidden sm:block`}>
            Healthcare Operations Management
          </p>
        </div>
      )}
    </div>
  );
}