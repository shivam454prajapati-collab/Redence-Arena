import { Link } from 'react-router-dom';

const CATEGORIES = ['Action', 'Adventure', 'Puzzle', 'Racing', 'Sports', 'Arcade', 'Strategy'];

export default function Footer() {
  return (
    <footer className="bg-game-card border-t border-game-border mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center glow-red">
                <span className="text-white font-orbitron font-black text-sm">R</span>
              </div>
              <span className="font-orbitron font-bold text-white text-lg">
                REDENCE<span className="text-primary-600">ARENA</span>
              </span>
            </Link>
            <p className="text-gray-500 text-sm font-inter leading-relaxed">
              The ultimate browser gaming platform. Play hundreds of free HTML5 games instantly — no downloads required.
            </p>
            <div className="flex gap-3 mt-4">
              {['🎮', '⚔️', '🏆'].map((emoji) => (
                <span key={emoji} className="text-2xl">{emoji}</span>
              ))}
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
