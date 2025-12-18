/**
 * Card component - reusable card container
 * @param {Object} props
 * @param {React.ReactNode} props.children - Card content
 * @param {string} props.variant - 'default', 'highlighted', 'clickable' (default: 'default')
 * @param {string} props.className - Additional CSS classes
 * @param {Function} props.onClick - Click handler (makes card clickable)
 * @param {string} props.padding - Padding size: 'none', 'small', 'medium', 'large' (default: 'medium')
 */
const Card = ({ 
  children, 
  variant = 'default', 
  className = '', 
  onClick, 
  padding = 'medium' 
}) => {
  const baseClasses = 'bg-white border border-gray-100 rounded-2xl shadow-xs';
  
  const variantClasses = {
    default: '',
    highlighted: 'border-primary-200 shadow-md ring-1 ring-primary-100',
    clickable: 'cursor-pointer hover:shadow-lg hover:border-primary-200 transition-all duration-200 ease-smooth hover:-translate-y-0.5'
  };

  const paddingClasses = {
    none: '',
    small: 'p-4',
    medium: 'p-5',
    large: 'p-8'
  };

  const classes = [
    baseClasses,
    variantClasses[variant],
    paddingClasses[padding],
    onClick ? variantClasses.clickable : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={classes} onClick={onClick}>
      {children}
    </div>
  );
};

/**
 * Card Header component
 */
export const CardHeader = ({ children, className = '' }) => {
  return (
    <div className={`border-b border-gray-100 pb-4 mb-5 ${className}`}>
      {children}
    </div>
  );
};

/**
 * Card Title component
 */
export const CardTitle = ({ children, className = '' }) => {
  return (
    <h3 className={`text-lg font-semibold text-gray-900 tracking-tight ${className}`}>
      {children}
    </h3>
  );
};

/**
 * Card Content component
 */
export const CardContent = ({ children, className = '' }) => {
  return (
    <div className={className}>
      {children}
    </div>
  );
};

/**
 * Card Footer component
 */
export const CardFooter = ({ children, className = '' }) => {
  return (
    <div className={`border-t border-gray-100 pt-4 mt-5 ${className}`}>
      {children}
    </div>
  );
};

export default Card;

