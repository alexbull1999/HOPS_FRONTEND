import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, X, AlertCircle } from 'lucide-react';
import Logo from '../common/Logo';
import UserProfileDropdown from '../common/UserProfileDropdown';
import { useAuth } from '../../context/AuthContext';
import { logger } from '../../utils/logger';

export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState(null);
  const { isAuthenticated, logout } = useAuth();

  const navLinks = isAuthenticated
    ? [
        { name: 'Dashboard', href: '/dashboard' },
        { name: 'Upload Data', href: '/upload' },
        { name: 'Forecasting', href: '/forecasting' },
      ]
    : [
        { name: 'Home', href: '/' },
        { name: 'Features', href: '/features' },
        { name: 'About', href: '/about' },
        { name: 'Pricing', href: '/pricing' },
        { name: 'Contact', href: '/contact' },
      ];

  const handleLogout = async () => {
    setLogoutError(null);
    try {
      await logout();
    } catch (error) {
      logger.errorProd('Logout failed in Navigation', error);
      setLogoutError('Failed to logout. Please try again.');
    }
  };

  return (
    <>
      {/* Logout Error Banner */}
      {logoutError && (
        <div className="fixed top-0 left-0 right-0 bg-red-50 border-b border-red-200 px-4 py-2 z-50">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2 text-red-800 text-sm">
              <AlertCircle className="h-4 w-4" />
              <span>{logoutError}</span>
            </div>
            <button
              onClick={() => setLogoutError(null)}
              className="text-red-600 hover:text-red-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
      
      <nav className={`fixed w-full bg-white/95 backdrop-blur-sm border-b border-gray-100 z-40 ${logoutError ? 'top-10' : 'top-0'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Logo size="small" />
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <div className="flex items-center gap-6">
              {navLinks.map((link) => (
                <NavLink
                  key={link.name}
                  to={link.href}
                  className={({ isActive }) =>
                    `font-medium transition-colors ${
                      isActive
                        ? 'text-blue-700 border-b-2 border-blue-700 pb-0.5'
                        : 'text-gray-600 hover:text-gray-900'
                    }`
                  }
                  end={link.href === '/'}
                >
                  {link.name}
                </NavLink>
              ))}
            </div>
            
            {/* Auth Action */}
            {isAuthenticated ? (
              <UserProfileDropdown />
            ) : (
              <a
                href="/login"
                className="ml-4 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Login
              </a>
            )}
          </div>
          
          {/* Mobile menu button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100"
          >
            {isMenuOpen ? (
              <X className="h-6 w-6 text-gray-600" />
            ) : (
              <Menu className="h-6 w-6 text-gray-600" />
            )}
          </button>
        </div>
      </div>
      
      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-b border-gray-100">
          <div className="px-4 pt-2 pb-3 space-y-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.href}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-md font-medium ${
                    isActive ? 'text-blue-700 bg-blue-50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`
                }
                onClick={() => setIsMenuOpen(false)}
                end={link.href === '/'}
              >
                {link.name}
              </NavLink>
            ))}
            {isAuthenticated ? (
              <>
                <NavLink
                  to="/account"
                  className={({ isActive }) =>
                    `block px-3 py-2 rounded-md font-medium ${
                      isActive ? 'text-blue-700 bg-blue-50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`
                  }
                  onClick={() => setIsMenuOpen(false)}
                >
                  My Account
                </NavLink>
                <button
                  onClick={() => { setIsMenuOpen(false); handleLogout(); }}
                  className="block w-full mt-2 px-3 py-2 bg-gray-200 text-gray-800 rounded-lg font-medium hover:bg-gray-300 text-center"
                >
                  Logout
                </button>
              </>
            ) : (
              <a
                href="/login"
                className="block w-full mt-2 px-3 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 text-center"
                onClick={() => setIsMenuOpen(false)}
              >
                Login
              </a>
            )}
          </div>
        </div>
      )}
      </nav>
    </>
  );
}