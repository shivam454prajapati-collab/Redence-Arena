import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import GameCard from './GameCard.jsx';
import SkeletonCard from '../ui/SkeletonCard.jsx';

export default function GameRow({ title, games = [], isLoading = false, viewAllLink }) {
  const scrollRef = useRef(null);

  const scroll = (dir) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 300, behavior: 'smooth' });
  };

  return (
    <section className="py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 px-0">
        <div className="flex items-center gap-3">
          <div className="w-1 h-6 bg-primary-600 rounded-full" />
          <h2 className="section-title">{title}</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => scroll(-1)}
            className="p-1.5 rounded-lg bg-game-card border border-game-border text-gray-400 hover:text-white hover:border-primary-600 transition-all"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            onClick={() => scroll(1)}
            className="p-1.5 rounded-lg bg-game-card border border-game-border text-gray-400 hover:text-white hover:border-primary-600 transition-all"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
          {viewAllLink && (
            <Link to={viewAllLink} className="text-sm text-primary-400 hover:text-primary-300 font-medium font-inter transition-colors ml-1">
              See all →
            </Link>
          )}
        </div>
      </div>

      {/* Horizontal scroll */}
      <div ref={scrollRef} className="flex gap-4 overflow-x-auto scrollbar-hide pb-2" style={{ scrollSnapType: 'x mandatory' }}>
        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="w-[220px] sm:w-[240px] flex-shrink-0">
                <SkeletonCard />
              </div>
            ))
          : games.map((game, i) => (
              <div key={game._id} className="w-[220px] sm:w-[240px] flex-shrink-0" style={{ scrollSnapAlign: 'start' }}>
                <GameCard game={game} index={i} />
              </div>
            ))
        }
      </div>
    </section>
  );
}
