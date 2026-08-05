import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import useAuthStore from '../../store/authStore.js';
import { useAuth } from '../../hooks/useAuth.js';
import DeveloperApplyModal from '../developer/DeveloperApplyModal.jsx';

const NAV_LINKS = [
  { to: '/home', label: 'Home' },
  { to: '/games', label: 'Games' },
  { to: '/categories', label: 'Categories' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const { user, isAuthenticated, isAdmin } = useAuthStore();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const searchRef = useRef(null);

  const isDeveloper = user?.role === 'developer' || user?.role === 'admin';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchValue.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchValue.trim())}`);
      setSearchOpen(false);
      setSearchValue('');
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled ? 'glassmorphism-strong shadow-lg' : 'bg-transparent'
      }`}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center glow-red group-hover:scale-110 transition-transform">
            <span className="text-white font-orbitron font-black text-sm">R</span>
          </div>
          <span className="font-orbitron font-bold text-white text-lg tracking-wider hidden sm:block">
            REDENCE<span className="text-primary-600">ARENA</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 font-inter ${
                  isActive
                    ? 'text-white bg-primary-600/20 text-primary-400'
                    : 'text-gray-400 hover:text-white hover:bg-game-surface'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          {isDeveloper && (
            <NavLink
              to="/developer"
              className={({ isActive }) =>
                `px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 font-inter ${
                  isActive
                    ? 'text-emerald-400 bg-emerald-500/20'
                    : 'text-gray-300 hover:text-white hover:bg-game-surface'
                }`
              }
            >
              🛠️ Developer Portal
            </NavLink>
          )}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {/* Search button */}
          <button
            onClick={() => setSearchOpen(true)}
            className="p-2 text-gray-400 hover:text-white hover:bg-game-surface rounded-lg transition-all"
            aria-label="Search games"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              {!isDeveloper && (
                <button
                  onClick={() => setApplyModalOpen(true)}
                  className="hidden sm:block text-xs font-semibold text-primary-400 hover:text-white bg-primary-600/20 border border-primary-500/30 px-3 py-1.5 rounded-lg transition-all font-inter"
                >
                  🚀 Apply as Developer
                </button>
              )}
              {isAdmin() && (
                <Link to="/admin" className="hidden sm:block text-xs font-medium text-primary-400 hover:text-primary-300 bg-primary-600/10 px-3 py-1.5 rounded-lg transition-all font-inter">
                  Admin
                </Link>
              )}
              <Link to="/dashboard" className="flex items-center gap-2 group">
                <div className="w-8 h-8 bg-primary-600/20 rounded-full flex items-center justify-center border border-primary-600/40 group-hover:border-primary-600 transition-all">
                  <span className="text-primary-400 text-xs font-bold font-inter">
                    {user?.name?.[0]?.toUpperCase() || 'U'}
                  </span>
                </div>
                <span className="hidden sm:block text-sm text-gray-300 group-hover:text-white transition-colors font-inter max-w-[80px] truncate">
                  {user?.name}
                </span>
              </Link>
              <button
                onClick={logout}
                className="hidden sm:block text-sm text-gray-400 hover:text-primary-400 transition-colors font-inter"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="text-sm text-gray-300 hover:text-white font-medium px-3 py-2 rounded-lg hover:bg-game-surface transition-all font-inter">
                Login
              </Link>
              <Link to="/signup" className="btn-primary text-sm py-2 px-4">
                Sign Up
              </Link>
            </div>
          )}

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 text-gray-400 hover:text-white rounded-lg"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              }
            </svg>
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden glassmorphism-strong border-t border-game-border px-4 py-4"
          >
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-4 py-3 rounded-lg text-sm font-medium mb-1 transition-all font-inter ${
                    isActive ? 'text-white bg-primary-600/20' : 'text-gray-400'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            {!isAuthenticated && (
              <div className="flex gap-2 mt-3">
                <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1 text-center text-sm text-gray-300 py-2 border border-game-border rounded-lg font-inter">Login</Link>
                <Link to="/signup" onClick={() => setMobileOpen(false)} className="flex-1 text-center text-sm btn-primary py-2">Sign Up</Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search Overlay */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center pt-24 px-4"
            onClick={() => setSearchOpen(false)}
          >
            <motion.form
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              onSubmit={handleSearch}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl"
            >
              <div className="relative">
                <input
                  ref={searchRef}
                  autoFocus
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  type="text"
                  placeholder="Search games, categories, tags..."
                  className="w-full bg-game-card border border-game-border text-white text-lg px-6 py-4 pr-14 rounded-2xl outline-none focus:border-primary-600 focus:shadow-glow font-inter placeholder-gray-500"
                />
                <button type="submit" className="absolute right-4 top-1/2 -translate-y-1/2 text-primary-600 hover:text-primary-400">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </button>
              </div>
              <p className="text-center text-gray-500 text-sm mt-3 font-inter">Press Enter to search · Esc to close</p>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      <DeveloperApplyModal
        isOpen={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        onSuccess={(msg) => alert(msg)}
      />
    </header>
  );
}
