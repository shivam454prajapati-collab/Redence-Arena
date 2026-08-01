import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const FALLBACK_IMG = 'https://placehold.co/1920x600/09090B/DC2626?text=FEATURED+GAME';

export default function HeroSection({ featuredGames = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (featuredGames.length <= 1) return;
    const interval = setInterval(() => {
      setActiveIndex((i) => (i + 1) % featuredGames.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [featuredGames.length]);

  const game = featuredGames[activeIndex];

  if (!game) {
    return (
      <div className="relative min-h-[500px] bg-game-card flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🎮</div>
          <p className="text-gray-400 font-inter">No featured games available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-[560px] lg:min-h-[640px] overflow-hidden">
      {/* Background image */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeIndex}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0"
        >
          <img
            src={game.coverImage || game.thumbnail || FALLBACK_IMG}
            alt={game.title}
            className="w-full h-full object-cover"
            onError={(e) => { e.target.src = FALLBACK_IMG; }}
          />
          {/* Multiple gradient overlays for depth */}
          <div className="absolute inset-0 bg-gradient-to-r from-game-bg via-game-bg/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-game-bg via-transparent to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-b from-game-bg/20 via-transparent to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Animated particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-primary-600 rounded-full opacity-60"
            animate={{
              x: [0, Math.random() * 200 - 100],
              y: [0, Math.random() * -300],
              opacity: [0, 0.8, 0],
            }}
            transition={{
              duration: 3 + i,
              repeat: Infinity,
              delay: i * 0.8,
            }}
            style={{ left: `${10 + i * 15}%`, bottom: '20%' }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full min-h-[560px] flex items-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeIndex}
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="max-w-xl py-20"
          >
            {/* Category badge */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="inline-flex items-center gap-2 bg-primary-600/20 border border-primary-600/40 text-primary-400 text-xs font-medium px-3 py-1.5 rounded-full mb-4 font-inter"
            >
              <span className="w-2 h-2 bg-primary-500 rounded-full animate-pulse" />
              {game.category} • Featured
            </motion.div>

            {/* Title */}
            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-black text-white font-orbitron leading-tight mb-4"
            >
              {game.title}
            </motion.h1>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="text-gray-300 text-base font-inter leading-relaxed mb-6 line-clamp-2"
            >
              {game.description}
            </motion.p>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 }}
              className="flex items-center gap-6 mb-8"
            >
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-yellow-400 fill-yellow-400" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span className="text-white font-semibold font-inter">{game.rating?.toFixed(1)}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-400 text-sm font-inter">
                <span>🎮</span>
                <span>{(game.plays || 0).toLocaleString()} plays</span>
              </div>
              <div className="flex items-center gap-2 text-gray-400 text-sm font-inter">
                <span>👨‍💻</span>
                <span>{game.developer}</span>
              </div>
            </motion.div>

            {/* Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="flex flex-wrap gap-3"
            >
              <Link
                to={`/games/${game.slug}`}
                className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-bold px-8 py-3.5 rounded-xl font-inter text-base transition-all shadow-glow hover:shadow-glow-lg hover:scale-105"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                </svg>
                Play Now
              </Link>
              <Link
                to="/games"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white font-semibold px-6 py-3.5 rounded-xl font-inter text-base border border-white/20 transition-all"
              >
                Explore Games
              </Link>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Slide indicators */}
      {featuredGames.length > 1 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
          {featuredGames.map((_, i) => (
            <button
              key={i}
              onClick={() => setActiveIndex(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === activeIndex ? 'bg-primary-600 w-8' : 'bg-white/30 w-1.5 hover:bg-white/50'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
