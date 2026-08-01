import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useFeatured } from '../hooks/useGames.js';
import HeroSection from '../components/game/HeroSection.jsx';
import GameRow from '../components/game/GameRow.jsx';
import CategoryCard from '../components/game/CategoryCard.jsx';
import { useQuery } from '@tanstack/react-query';
import { getCategories } from '../api/categoriesApi.js';
import { getHomepageData } from '../api/gamesApi.js';

const CATEGORY_ICONS = {
  Action: '⚔️', Adventure: '🗺️', Puzzle: '🧩', Racing: '🏎️',
  Sports: '⚽', Arcade: '🕹️', Strategy: '♟️', Shooter: '🎯',
};

export default function LandingPage() {
  const { data: homeData, isLoading } = useQuery({
    queryKey: ['homepage'],
    queryFn: () => getHomepageData().then((r) => r.data.data),
    staleTime: 5 * 60 * 1000,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => getCategories().then((r) => r.data.data.categories),
  });

  return (
    <div className="page-enter min-h-screen bg-game-bg">
      {/* Hero */}
      <HeroSection featuredGames={homeData?.featured || []} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {/* Trending */}
        <GameRow
          title="🔥 Trending Now"
          games={homeData?.trending || []}
          isLoading={isLoading}
          viewAllLink="/games?sort=-plays"
        />

        {/* Categories grid */}
        <section className="py-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-1 h-6 bg-primary-600 rounded-full" />
            <h2 className="section-title">Browse Categories</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {categories.map((cat, i) => (
              <CategoryCard key={cat._id} category={cat} index={i} />
            ))}
          </div>
        </section>

        {/* Popular */}
        <GameRow
          title="⭐ Most Popular"
          games={homeData?.popular || []}
          isLoading={isLoading}
          viewAllLink="/games"
        />

        {/* Top Rated */}
        <GameRow
          title="🏆 Top Rated"
          games={homeData?.topRated || []}
          isLoading={isLoading}
          viewAllLink="/games?sort=-rating"
        />

        {/* New Releases */}
        <GameRow
          title="🆕 New Releases"
          games={homeData?.newReleases || []}
          isLoading={isLoading}
          viewAllLink="/games?sort=-createdAt"
        />

        {/* Category rows */}
        {homeData?.categoryRows?.filter((row) => row.games.length > 0).map((row) => (
          <GameRow
            key={row.category}
            title={`${CATEGORY_ICONS[row.category] || '🎮'} ${row.category}`}
            games={row.games}
            viewAllLink={`/games?category=${row.category}`}
          />
        ))}

        {/* CTA Banner */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-8 bg-gradient-to-r from-primary-900/40 via-primary-800/20 to-transparent border border-primary-600/30 rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-game-grid-bg opacity-30 pointer-events-none" />
          <div className="relative">
            <h2 className="text-3xl sm:text-4xl font-black text-white font-orbitron mb-4">
              Ready to <span className="text-gradient">Play?</span>
            </h2>
            <p className="text-gray-400 font-inter mb-8 max-w-lg mx-auto">
              Join thousands of players and explore hundreds of free HTML5 games — all playable instantly in your browser.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link to="/games" className="btn-primary text-base py-3 px-8">
                Browse All Games
              </Link>
              <Link to="/signup" className="btn-outline text-base py-3 px-8">
                Create Account
              </Link>
            </div>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
