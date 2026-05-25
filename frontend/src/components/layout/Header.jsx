import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../redux/slices/authSlice';

const NAV_BY_ROLE = {
  ROLE_STUDENT: [
    { label: 'Dashboard', to: '/dashboard' },
    { label: 'Groups', to: '/dashboard/groups' },
    { label: 'Resources', to: '/dashboard/resources' },
    { label: 'Tasks', to: '/dashboard/tasks' },
    { label: 'Whiteboard', to: '/dashboard/whiteboard' },
    { label: 'Video Room', to: '/dashboard/video' },
  ],
  ROLE_TEACHER: [
    { label: 'Teacher Portal', to: '/teacher' },
    { label: 'My Groups', to: '/teacher/groups' },
    { label: 'Resources', to: '/teacher/resources' },
  ],
  ROLE_ADMIN: [
    { label: 'Admin Panel', to: '/admin' },
    { label: 'Users', to: '/admin/users' },
    { label: 'Groups', to: '/admin/groups' },
  ],
};

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const navLinks = (isAuthenticated && user?.role && NAV_BY_ROLE[user.role]) || [];

  const roleBadgeColor = {
    ROLE_ADMIN: 'bg-red-100 text-red-700',
    ROLE_TEACHER: 'bg-purple-100 text-purple-700',
    ROLE_STUDENT: 'bg-blue-100 text-blue-700',
  }[user?.role] || 'bg-gray-100 text-gray-700';

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">SCH</span>
              </div>
              <span className="text-xl font-bold text-gray-900 hidden sm:block">
                Student Collaboration Hub
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {isAuthenticated ? (
              <>
                {navLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="ml-4 flex items-center space-x-3">
                  <span className="text-sm text-gray-700">{user?.username}</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${roleBadgeColor}`}>
                    {user?.role?.replace('ROLE_', '')}
                  </span>
                  <button
                    onClick={handleLogout}
                    className="text-gray-700 hover:text-red-600 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/features" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                  Features
                </Link>
                <Link to="/about" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                  About
                </Link>
                <Link to="/contact" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                  Contact
                </Link>
                <Link to="/faq" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                  FAQ
                </Link>
                <Link to="/login" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                  Login
                </Link>
                <Link to="/register" className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200">
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:text-primary-600"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {isMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden pb-4">
            {isAuthenticated ? (
              <div className="space-y-1">
                <div className="px-3 py-2 text-sm text-gray-700 border-b border-gray-200">
                  <p className="font-medium">{user?.username}</p>
                  <p className={`text-xs mt-0.5 font-medium ${roleBadgeColor} inline-block px-2 py-0.5 rounded-full`}>
                    {user?.role?.replace('ROLE_', '')}
                  </p>
                </div>
                {navLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setIsMenuOpen(false)}
                    className="block px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-md"
                  >
                    {link.label}
                  </Link>
                ))}
                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-3 py-2 text-red-600 hover:bg-red-50 rounded-md"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="space-y-1">
                <Link to="/features" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-md">
                  Features
                </Link>
                <Link to="/about" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-md">
                  About
                </Link>
                <Link to="/contact" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-md">
                  Contact
                </Link>
                <Link to="/faq" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-md">
                  FAQ
                </Link>
                <Link to="/login" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-md">
                  Login
                </Link>
                <Link to="/register" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-md">
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        )}
      </nav>
    </header>
  );
};

export default Header;
