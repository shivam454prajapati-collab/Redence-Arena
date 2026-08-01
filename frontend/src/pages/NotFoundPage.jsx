import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 game-grid-bg">
      <div className="text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          className="relative mb-8"
        >
          <span className="text-[120px] font-black font-orbitron text-primary-600/20 select-none leading-none">404</span>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-6xl">🎮</span>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <h1 className="text-3xl font-black text-white font-orbitron mb-3">
            Game <span className="text-gradient">Over</span>
          </h1>
          <p className="text-gray-500 font-inter mb-8 max-w-sm mx-auto">
            This page doesn't exist. Maybe it's in another castle?
          </p>
          <div className="flex gap-4 justify-center">
            <Link to="/" className="btn-primary">Go Home</Link>
            <Link to="/games" className="btn-outline">Browse Games</Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
