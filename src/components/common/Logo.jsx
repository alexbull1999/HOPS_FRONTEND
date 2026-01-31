export default function Logo({ size = 'default', showText = true, className = '' }) {
  const sizeClasses = {
    small: {
      logo: 'h-12',
      subtext: 'text-xs'
    },
    default: {
      logo: 'h-14',
      subtext: 'text-sm'
    },
    large: {
      logo: 'h-20',
      subtext: 'text-base'
    }
  };

  const config = sizeClasses[size] || sizeClasses.default;

  return (
    <div className={`flex flex-col items-start gap-1 ${className}`}>
      <img 
        src="/logos/Logo.png" 
        alt="Omnia" 
        className={`${config.logo} w-auto object-contain`}
      />
      
      {showText && (
        <p className={`text-gray-600 ${config.subtext}`}>
          Healthcare Operations Management
        </p>
      )}
    </div>
  );
}