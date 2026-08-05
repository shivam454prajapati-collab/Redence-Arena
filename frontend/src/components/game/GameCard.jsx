import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useFavorites } from '../../hooks/useFavorites.js';
import useAuthStore from '../../store/authStore.js';

const FALLBACK_IMG = 'https://placehold.co/400x300/18181B/DC2626?text=GAME';

const StarRating = ({ rating }) => (
  <div className="flex items-center gap-1">
    <svg className="w-3 h-3 text-yellow-400 fill-yellow-400" viewBox="0 0 20 20">
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
    <span className="text-yellow-400 text-xs font-medium font-inter">{rating?.toFixed(1) || '0.0'}</span>
  </div>
);

export default function GameCard({ game, index = 0 }) {
  const [imgError, setImgError] = useState(false);
  const { isFavorited, toggleFavorite } = useFavorites();
  const { user, isAuthenticated } = useAuthStore();

  const handleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isAuthenticated) toggleFavorite(game._id);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="group relative"
    >
      <Link to={`/games/${game.slug}`} className="block">
        <div className="bg-game-card border border-game-border rounded-2xl overflow-hidden card-hover">
          {/* Thumbnail */}
          <div className="relative aspect-video overflow-hidden bg-game-surface">
            <img
              src={imgError ? FALLBACK_IMG : (game.thumbnail || FALLBACK_IMG)}
              alt={game.title}
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              loading="lazy"
            />

            {/* Overlay on hover */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                className="bg-primary-600 rounded-full p-3 shadow-glow"
              >
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                </svg>
              </motion.div>
            </div>

            {/* Source badge */}
            <div className="absolute top-2 left-2 bg-black/75 backdrop-blur-sm text-[10px] text-gray-200 px-2 py-0.5 rounded-md font-inter border border-white/10 font-medium">
              {game.provider === 'external' ? '⚡ Powered by External Provider' : '🎮 Hosted by Redence Arena'}
            </div>

            {/* Trending badge */}
            {game.isTrending && (
              <div className="absolute top-2 right-2 bg-primary-600/90 text-xs text-white px-2 py-1 rounded-md font-inter font-medium animate-glow-pulse">
                🔥 Hot
              </div>
            )}

            {/* Favorite button (For users and developers, hidden for admin) */}
            {isAuthenticated && user?.role !== 'admin' && (
              <button
                onClick={handleFavorite}
                className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-all duration-200 bg-black/70 backdrop-blur-sm rounded-full p-1.5 hover:bg-primary-600/80"
              >
                {isFavorited(game._id) ? (
                  <svg className="w-4 h-4 text-primary-400 fill-primary-400" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                )}
              </button>
            )}
          </div>

          {/* Info */}
          <div className="p-3">
            <h3 className="font-semibold text-white text-sm line-clamp-1 font-inter mb-1 group-hover:text-primary-400 transition-colors">
              {game.title}
            </h3>
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500 font-inter">{game.category}</span>
              <StarRating rating={game.rating} />
            </div>
            <div className="mt-2 flex items-center gap-1 text-xs text-gray-600 font-inter">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
              </svg>
              {(game.plays || 0).toLocaleString()}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
