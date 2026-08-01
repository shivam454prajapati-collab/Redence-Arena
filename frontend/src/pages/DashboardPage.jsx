import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import useAuthStore from '../store/authStore.js';
import useGameStore from '../store/gameStore.js';
import { useFavorites } from '../hooks/useFavorites.js';
import GameGrid from '../components/game/GameGrid.jsx';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { recentlyPlayed } = useGameStore();
  const { favorites, isLoading: favLoading } = useFavorites();

  return (
    <div className="page-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Profile header */}
      <div className="bg-game-card border border-game-border rounded-2xl p-6 mb-8 flex items-center gap-6">
        <div className="w-20 h-20 bg-primary-600/20 rounded-2xl flex items-center justify-center border-2 border-primary-600/40 glow-red flex-shrink-0">
          {user?.avatar ? (
            <img src={user.avatar} alt={user.name} className="w-full h-full object-cover rounded-2xl" />
          ) : (
            <span className="text-primary-400 font-black font-orbitron text-3xl">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </span>
          )}
        </div>
        <div>
          <h1 className="text-2xl font-black text-white font-orbitron">{user?.name}</h1>
          <p className="text-gray-500 font-inter text-sm mt-1">{user?.email}</p>
          <div className="flex items-center gap-3 mt-3">
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium font-inter ${
              user?.role === 'admin'
                ? 'bg-primary-600/20 text-primary-400 border border-primary-600/40'
                : 'bg-game-surface text-gray-400 border border-game-border'
            }`}>
              {user?.role === 'admin' ? '👑 Admin' : '🎮 Player'}
            </span>
            <span className="text-xs text-gray-600 font-inter">
              Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
            </span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Favorites', value: favorites.length, icon: '❤️' },
          { label: 'Recently Played', value: recentlyPlayed.length, icon: '🕹️' },
          { label: 'Role', value: user?.role, icon: '👤' },
        ].map((stat) => (
          <div key={stat.label} className="bg-game-card border border-game-border rounded-2xl p-5 text-center">
            <div className="text-3xl mb-2">{stat.icon}</div>
            <div className="text-2xl font-black text-white font-orbitron">{stat.value}</div>
            <div className="text-gray-500 text-sm font-inter mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Favorites */}
      <section className="mb-10">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-1 h-6 bg-primary-600 rounded-full" />
          <h2 className="section-title">Favorite Games</h2>
        </div>
        {favorites.length > 0 ? (
          <GameGrid games={favorites} isLoading={favLoading} skeletonCount={4} cols="compact" />
        ) : (
          <div className="bg-game-card border border-game-border rounded-2xl p-10 text-center">
            <div className="text-5xl mb-3">❤️</div>
            <p className="text-white font-semibold font-inter">No favorites yet</p>
            <p className="text-gray-500 text-sm font-inter mt-1 mb-4">Heart a game to save it here</p>
            <Link to="/games" className="btn-primary text-sm py-2 px-5">Browse Games</Link>
          </div>
        )}
      </section>

      {/* Recently played */}
      <section>
        <div className="flex items-center gap-3 mb-5">
          <div className="w-1 h-6 bg-primary-600 rounded-full" />
          <h2 className="section-title">Recently Played</h2>
        </div>
        {recentlyPlayed.length > 0 ? (
          <GameGrid games={recentlyPlayed} cols="compact" />
        ) : (
          <div className="bg-game-card border border-game-border rounded-2xl p-10 text-center">
            <div className="text-5xl mb-3">🕹️</div>
            <p className="text-white font-semibold font-inter">No games played yet</p>
            <p className="text-gray-500 text-sm font-inter mt-1 mb-4">Your play history will appear here</p>
            <Link to="/games" className="btn-primary text-sm py-2 px-5">Play Now</Link>
          </div>
        )}
      </section>
    </div>
  );
}
