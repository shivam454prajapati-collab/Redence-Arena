import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGame } from '../hooks/useGames.js';
import { useFavorites } from '../hooks/useFavorites.js';
import useAuthStore from '../store/authStore.js';
import GamePlayer from '../components/game/GamePlayer.jsx';
import GameComments from '../components/game/GameComments.jsx';
import Badge from '../components/ui/Badge.jsx';
import Spinner from '../components/ui/Spinner.jsx';

const FALLBACK_IMG = 'https://placehold.co/800x450/18181B/DC2626?text=NO+IMAGE';

export default function GameDetailsPage() {
  const { slug } = useParams();
  const { data, isLoading, error } = useGame(slug);
  const { isFavorited, toggleFavorite } = useFavorites();
  const { user, isAuthenticated } = useAuthStore();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="xl" />
      </div>
    );
  }

  if (error || !data?.game) {
    return (
      <div className="min-h-screen flex items-center justify-center text-center px-4">
        <div>
          <div className="text-8xl mb-6">🎮</div>
          <h1 className="text-3xl font-black text-white font-orbitron mb-4">Game Not Available</h1>
          <p className="text-gray-400 font-inter mb-8">This game could not be found or is temporarily unavailable.</p>
          <Link to="/games" className="btn-primary">← Back to Games</Link>
        </div>
      </div>
    );
  }

  const { game, related = [] } = data;
  const favorited = isFavorited(game._id);

  return (
    <div className="page-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 font-inter mb-6">
        <Link to="/games" className="hover:text-primary-400 transition-colors">Games</Link>
        <span>/</span>
        <span className="text-gray-400">{game.category}</span>
        <span>/</span>
        <span className="text-white truncate max-w-[200px]">{game.title}</span>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left: Player + details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Game Player */}
          <GamePlayer game={game} />

          {/* Game info */}
          <div className="bg-game-card border border-game-border rounded-2xl p-6">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h1 className="text-2xl font-black text-white font-orbitron">{game.title}</h1>
                <p className="text-gray-500 text-sm font-inter mt-1">by {game.developer}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {isAuthenticated && user?.role !== 'admin' && (
                  <button
                    onClick={() => toggleFavorite(game._id)}
                    className={`p-2.5 rounded-xl border transition-all ${
                      favorited
                        ? 'bg-primary-600/20 border-primary-600 text-primary-400'
                        : 'bg-game-surface border-game-border text-gray-500 hover:border-primary-600 hover:text-primary-400'
                    }`}
                  >
                    <svg className={`w-5 h-5 ${favorited ? 'fill-primary-400' : ''}`} viewBox="0 0 24 24" stroke="currentColor" fill={favorited ? 'currentColor' : 'none'}>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </button>
                )}
              </div>
            </div>

            {/* Stats row */}
            <div className="flex flex-wrap gap-4 mb-5 pb-5 border-b border-game-border">
              <div className="flex items-center gap-1.5">
                <svg className="w-4 h-4 text-yellow-400 fill-yellow-400" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span className="text-white font-semibold font-inter text-sm">{game.rating?.toFixed(1)} Rating</span>
              </div>
              <div className="text-gray-500 text-sm font-inter">
                🎮 {(game.plays || 0).toLocaleString()} plays
              </div>
              <Badge variant={game.provider === 'external' ? 'yellow' : 'green'}>
                {game.provider === 'external' ? 'External Provider' : 'Self-Hosted'}
              </Badge>
              <Badge variant={game.status === 'active' ? 'green' : 'default'}>
                {game.status}
              </Badge>
            </div>

            {/* Description */}
            {game.description && (
              <p className="text-gray-400 font-inter text-sm leading-relaxed mb-4">{game.description}</p>
            )}

            {/* Tags */}
            {game.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {game.tags.map((tag) => (
                  <Link key={tag} to={`/search?q=${tag}`}
                    className="bg-game-surface border border-game-border text-gray-400 hover:text-primary-400 hover:border-primary-600 text-xs px-3 py-1.5 rounded-full font-inter transition-all">
                    #{tag}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Comments & Ratings */}
          <GameComments gameSlug={game.slug} />
        </div>

        {/* Right: Cover + meta */}
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-game-card border border-game-border rounded-2xl overflow-hidden"
          >
            <img
              src={game.coverImage || game.thumbnail || FALLBACK_IMG}
              alt={game.title}
              onError={(e) => { e.target.src = FALLBACK_IMG; }}
              className="w-full aspect-video object-cover"
            />
            <div className="p-4 space-y-3">
              <div className="flex justify-between text-sm font-inter">
                <span className="text-gray-500">Category</span>
                <Link to={`/games?category=${game.category}`} className="text-primary-400 hover:text-primary-300">{game.category}</Link>
              </div>
              <div className="flex justify-between text-sm font-inter">
                <span className="text-gray-500">Developer</span>
                <span className="text-white">{game.developer}</span>
              </div>
              <div className="flex justify-between text-sm font-inter">
                <span className="text-gray-500">Source</span>
                <span className="text-white">{game.source || 'Redence Arena'}</span>
              </div>
              <div className="flex justify-between text-sm font-inter">
                <span className="text-gray-500">Added</span>
                <span className="text-white">{new Date(game.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </motion.div>

          {/* Related games */}
          {related.length > 0 && (
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-1 h-5 bg-primary-600 rounded-full" />
                <h3 className="font-semibold text-white font-orbitron text-sm">Related Games</h3>
              </div>
              <div className="space-y-3">
                {related.slice(0, 5).map((g) => (
                  <Link key={g._id} to={`/games/${g.slug}`}
                    className="flex gap-3 p-3 bg-game-card border border-game-border rounded-xl hover:border-primary-600/50 transition-all group">
                    <img src={g.thumbnail || FALLBACK_IMG} alt={g.title} onError={(e) => { e.target.src = FALLBACK_IMG; }}
                      className="w-16 h-12 object-cover rounded-lg flex-shrink-0" />
                    <div className="overflow-hidden">
                      <p className="text-sm font-medium text-white font-inter truncate group-hover:text-primary-400 transition-colors">{g.title}</p>
                      <p className="text-xs text-gray-500 font-inter">{g.category}</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <svg className="w-3 h-3 text-yellow-400 fill-yellow-400" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        <span className="text-xs text-yellow-400 font-inter">{g.rating?.toFixed(1)}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
