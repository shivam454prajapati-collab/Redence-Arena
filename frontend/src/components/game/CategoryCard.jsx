import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const CATEGORY_ICONS = {
  Action: '⚔️', Adventure: '🗺️', Puzzle: '🧩', Racing: '🏎️',
  Sports: '⚽', Arcade: '🕹️', Strategy: '♟️', Shooter: '🎯',
};

export default function CategoryCard({ category, index = 0 }) {
  const icon = CATEGORY_ICONS[category.name] || category.icon || '🎮';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Link
        to={`/games?category=${encodeURIComponent(category.name)}`}
        className="group block bg-game-card border border-game-border rounded-2xl p-6 text-center card-hover hover:border-primary-600/50"
      >
        <div className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-300">
          {icon}
        </div>
        <h3 className="font-semibold text-white font-inter text-sm mb-1 group-hover:text-primary-400 transition-colors">
          {category.name}
        </h3>
        {category.gameCount !== undefined && (
          <p className="text-xs text-gray-500 font-inter">
            {category.gameCount} {category.gameCount === 1 ? 'game' : 'games'}
          </p>
        )}
      </Link>
    </motion.div>
  );
}
