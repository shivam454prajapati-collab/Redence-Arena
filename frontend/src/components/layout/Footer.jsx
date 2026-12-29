import { Link } from 'react-router-dom';

const CATEGORIES = ['Action', 'Adventure', 'Puzzle', 'Racing', 'Sports', 'Arcade', 'Strategy'];
const DISCORD_URL = import.meta.env.VITE_DISCORD_URL || '';

export default function Footer() {
  return (
    <footer className="bg-game-card border-t border-game-border mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link to="/" className="inline-flex items-center mb-4" aria-label="Redence Arena">
              <img
                src="/redence-arena-logo.png"
                alt="REDENCE ARENA"
                className="h-8 w-auto object-contain"
              />
            </Link>
            <p className="text-gray-500 text-sm font-inter leading-relaxed">
              The ultimate browser gaming platform. Play hundreds of free HTML5 games instantly — no downloads required.
            </p>
            <div className="flex items-center gap-3 mt-4">
              {DISCORD_URL && (
                <a
                  href={DISCORD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#5865F2]/15 hover:bg-[#5865F2]/25 border border-[#5865F2]/40 text-[#8b96ff] text-xs font-semibold px-3.5 py-2 rounded-lg transition-all font-inter"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                  </svg>
                  Join Discord
                </a>
              )}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="font-orbitron font-semibold text-white mb-4 text-sm tracking-wider">NAVIGATION</h3>
            <ul className="space-y-2">
              {[{ to: '/home', label: 'Home' }, { to: '/games', label: 'All Games' }, { to: '/categories', label: 'Categories' }, { to: '/search', label: 'Search' }].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-gray-500 hover:text-primary-400 text-sm transition-colors font-inter">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-orbitron font-semibold text-white mb-4 text-sm tracking-wider">CATEGORIES</h3>
            <ul className="space-y-2">
              {CATEGORIES.map((cat) => (
                <li key={cat}>
                  <Link to={`/games?category=${cat}`} className="text-gray-500 hover:text-primary-400 text-sm transition-colors font-inter">
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="font-orbitron font-semibold text-white mb-4 text-sm tracking-wider">ACCOUNT</h3>
            <ul className="space-y-2">
              {[{ to: '/login', label: 'Login' }, { to: '/signup', label: 'Sign Up' }, { to: '/dashboard', label: 'Dashboard' }].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-gray-500 hover:text-primary-400 text-sm transition-colors font-inter">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-game-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-gray-600 text-sm font-inter">
            © {new Date().getFullYear()} Redence Arena. All rights reserved.
          </p>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-primary-600 rounded-full animate-pulse" />
            <span className="text-gray-600 text-xs font-inter">Live Gaming Platform</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
