/**
 * Admin Helper Utilities
 * Helper functions for admin center functionality
 */

/**
 * Check if the current user is an admin for the selected trust
 * @param {Object} user - Current user object
 * @param {string} selectedTrustId - Currently selected trust ID
 * @returns {boolean} True if user is admin
 */
export function isUserAdmin(user, selectedTrustId) {
  if (!user || !selectedTrustId) return false;
  
  const membership = user.memberships?.find(m => m.trust_id === selectedTrustId);
  return membership?.role === 'admin';
}

/**
 * Parse name from email if name is not provided
 * @param {string} email - Email address
 * @returns {Object} Object with firstName and lastName
 */
export function parseNameFromEmail(email) {
  if (!email) return { firstName: '', lastName: '' };
  
  // Get the part before @
  const localPart = email.split('@')[0];
  
  // Split by common separators
  const parts = localPart.split(/[._-]/);
  
  if (parts.length >= 2) {
    return {
      firstName: capitalizeFirst(parts[0]),
      lastName: capitalizeFirst(parts[parts.length - 1])
    };
  }
  
  return {
    firstName: capitalizeFirst(localPart),
    lastName: ''
  };
}

/**
 * Capitalize first letter of a string
 * @param {string} str - String to capitalize
 * @returns {string} Capitalized string
 */
function capitalizeFirst(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

/**
 * Format user data for display in table
 * @param {Object} allowedEmail - Allowed email object from API
 * @returns {Object} Formatted user data
 */
export function formatUserForDisplay(allowedEmail) {
  const { firstName, lastName } = allowedEmail.first_name && allowedEmail.last_name
    ? { firstName: allowedEmail.first_name, lastName: allowedEmail.last_name }
    : parseNameFromEmail(allowedEmail.email);
  
  return {
    id: allowedEmail.id,
    email: allowedEmail.email,
    firstName,
    lastName,
    role: allowedEmail.role || 'user',
    isAdmin: allowedEmail.role === 'admin',
    createdAt: allowedEmail.created_at,
    updatedAt: allowedEmail.updated_at
  };
}

/**
 * Sort users by a given field
 * @param {Array} users - Array of user objects
 * @param {string} field - Field to sort by
 * @param {string} direction - 'asc' or 'desc'
 * @returns {Array} Sorted array
 */
export function sortUsers(users, field, direction = 'asc') {
  return [...users].sort((a, b) => {
    let aVal = a[field];
    let bVal = b[field];
    
    // Handle case-insensitive string comparison
    if (typeof aVal === 'string') {
      aVal = aVal.toLowerCase();
      bVal = bVal.toLowerCase();
    }
    
    if (aVal < bVal) return direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return direction === 'asc' ? 1 : -1;
    return 0;
  });
}

/**
 * Filter users by search query
 * @param {Array} users - Array of user objects
 * @param {string} query - Search query
 * @returns {Array} Filtered array
 */
export function filterUsers(users, query) {
  if (!query || query.trim() === '') return users;
  
  const lowerQuery = query.toLowerCase().trim();
  
  return users.filter(user => {
    return (
      user.email.toLowerCase().includes(lowerQuery) ||
      user.firstName.toLowerCase().includes(lowerQuery) ||
      user.lastName.toLowerCase().includes(lowerQuery) ||
      `${user.firstName} ${user.lastName}`.toLowerCase().includes(lowerQuery)
    );
  });
}

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} True if valid
 */
export function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

