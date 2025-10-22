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
  const baseClasses = 'bg-white border border-gray-200 rounded-lg';
  
  const variantClasses = {
    default: '',
    highlighted: 'border-blue-300 shadow-sm',
    clickable: 'cursor-pointer hover:shadow-lg hover:border-blue-300 transition-all'
  };

  const paddingClasses = {
    none: '',
    small: 'p-3',
    medium: 'p-4',
    large: 'p-6'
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
    <div className={`border-b border-gray-200 pb-3 mb-4 ${className}`}>
      {children}
    </div>
  );
};

/**
 * Card Title component
 */
export const CardTitle = ({ children, className = '' }) => {
  return (
    <h3 className={`text-lg font-bold text-gray-900 ${className}`}>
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
    <div className={`border-t border-gray-200 pt-3 mt-4 ${className}`}>
      {children}
    </div>
  );
};

export default Card;

