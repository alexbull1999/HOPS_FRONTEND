import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from '../common/Logo';
import { useAuth } from '../../context/AuthContext';

export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { isAuthenticated, logout, loading } = useAuth();

  const navLinks = isAuthenticated
    ? [
        { name: 'Dashboard', href: '/dashboard' },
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
    await logout();
  };

  return (
    <nav className="fixed top-0 w-full bg-white/95 backdrop-blur-sm border-b border-gray-100 z-50">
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
              <button
                onClick={handleLogout}
                disabled={loading}
                className="ml-4 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg font-medium hover:bg-gray-300 disabled:opacity-50"
              >
                {loading ? 'Signing out…' : 'Logout'}
              </button>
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
              <button
                onClick={() => { setIsMenuOpen(false); handleLogout(); }}
                className="block w-full mt-2 px-3 py-2 bg-gray-200 text-gray-800 rounded-lg font-medium hover:bg-gray-300 text-center"
              >
                Logout
              </button>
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
  );
}