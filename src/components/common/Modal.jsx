import { useEffect } from 'react';
import { X } from 'lucide-react';

/**
 * Modal component - reusable modal dialog
 * @param {Object} props
 * @param {boolean} props.isOpen - Whether modal is open
 * @param {Function} props.onClose - Close handler
 * @param {React.ReactNode} props.children - Modal content
 * @param {string} props.title - Modal title
 * @param {string} props.size - 'small', 'medium', 'large', 'fullscreen' (default: 'medium')
 * @param {boolean} props.showCloseButton - Show close button (default: true)
 * @param {boolean} props.closeOnBackdropClick - Close when clicking backdrop (default: true)
 * @param {string} props.className - Additional CSS classes for modal content
 */
const Modal = ({ 
  isOpen, 
  onClose, 
  children, 
  title, 
  size = 'medium',
  showCloseButton = true,
  closeOnBackdropClick = true,
  className = ''
}) => {
  // Handle escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    small: 'max-w-md',
    medium: 'max-w-2xl',
    large: 'max-w-4xl',
    fullscreen: 'max-w-7xl w-full mx-4'
  };

  const handleBackdropClick = (e) => {
    if (closeOnBackdropClick && e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-gray-900 bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={handleBackdropClick}
    >
      <div className={`bg-white rounded-3xl shadow-2xl ${sizeClasses[size]} w-full max-h-[90vh] overflow-auto ${className} animate-in`}>
        {(title || showCloseButton) && (
          <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10 rounded-t-3xl">
            {title && (
              <h2 className="text-2xl font-bold text-gray-900 tracking-tight">{title}</h2>
            )}
            {showCloseButton && (
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors duration-200 ml-auto p-2 rounded-xl hover:bg-gray-100"
                aria-label="Close modal"
              >
                <X size={24} />
              </button>
            )}
          </div>
        )}
        
        <div className="p-8">
          {children}
        </div>
      </div>
    </div>
  );
};

/**
 * Modal Header component (for custom headers)
 */
export const ModalHeader = ({ children, onClose, className = '' }) => {
  return (
    <div className={`px-8 py-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10 rounded-t-3xl ${className}`}>
      {children}
      {onClose && (
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 transition-colors duration-200 ml-auto p-2 rounded-xl hover:bg-gray-100"
          aria-label="Close modal"
        >
          <X size={24} />
        </button>
      )}
    </div>
  );
};

/**
 * Modal Body component
 */
export const ModalBody = ({ children, className = '' }) => {
  return (
    <div className={`p-8 ${className}`}>
      {children}
    </div>
  );
};

/**
 * Modal Footer component
 */
export const ModalFooter = ({ children, className = '' }) => {
  return (
    <div className={`px-8 py-6 border-t border-gray-100 flex items-center justify-end gap-4 ${className}`}>
      {children}
    </div>
  );
};

/**
 * Confirmation Modal (specific variant)
 */
export const ConfirmModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'primary' // 'primary', 'danger'
}) => {
  const confirmButtonClasses = variant === 'danger'
    ? 'bg-red-600 hover:bg-red-700 text-white shadow-sm hover:shadow-md'
    : 'bg-primary-600 hover:bg-primary-700 text-white shadow-sm hover:shadow-md';

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="small">
      {title && (
        <h3 className="text-xl font-bold text-gray-900 mb-5 tracking-tight">{title}</h3>
      )}
      
      {message && (
        <p className="text-gray-600 mb-8 leading-relaxed">{message}</p>
      )}
      
      <div className="flex items-center justify-end gap-3">
        <button
          onClick={onClose}
          className="px-5 py-2.5 border-2 border-gray-200 rounded-xl text-gray-700 font-semibold hover:bg-gray-50 hover:border-gray-300 transition-all duration-200"
        >
          {cancelText}
        </button>
        <button
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className={`px-5 py-2.5 rounded-xl font-semibold transition-all duration-200 ${confirmButtonClasses}`}
        >
          {confirmText}
        </button>
      </div>
    </Modal>
  );
};

export default Modal;

