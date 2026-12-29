import { useQuery } from '@tanstack/react-query';
import { getHomepageData } from '../api/gamesApi.js';
import { getCategories } from '../api/categoriesApi.js';
import HeroSection from '../components/game/HeroSection.jsx';
import GameRow from '../components/game/GameRow.jsx';
import CategoryCard from '../components/game/CategoryCard.jsx';

const CATEGORY_ICONS = {
  Action: '⚔️', Adventure: '🗺️', Puzzle: '🧩', Racing: '🏎️',
  Sports: '⚽', Arcade: '🕹️', Strategy: '♟️', Shooter: '🎯',
  Casual: '🎲', Multiplayer: '👥', Cooking: '🍳',
};

export default function HomePage() {
  const {
    data: homeData,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['homepage'],
    queryFn: () => getHomepageData().then((r) => r.data.data),
    staleTime: 5 * 60 * 1000,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => getCategories().then((r) => r.data.data.categories),
  });

  const sections = [
    { key: 'trending', title: '🔥 Trending Now', link: '/games?sort=-plays' },
    { key: 'popular', title: '⭐ Most Popular', link: '/games' },
    { key: 'topRated', title: '🏆 Top Rated', link: '/games?sort=-rating' },
    { key: 'newReleases', title: '🆕 New Releases', link: '/games?sort=-createdAt' },
  ];

  const featuredGames =
    homeData?.featured?.length > 0
      ? homeData.featured
      : homeData?.trending?.slice(0, 5) || [];

  const hasAnyGames = sections.some((s) => (homeData?.[s.key] || []).length > 0);

  return (
    <div className="page-enter">
      {/* Featured Hero Spotlight */}
      {!isLoading && featuredGames.length > 0 && (
        <HeroSection featuredGames={featuredGames} />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error state */}
        {isError && (
          <div className="mb-8 rounded-2xl border border-red-500/30 bg-red-500/10 px-6 py-8 text-center">
            <p className="text-white font-orbitron font-bold text-lg mb-2">
              Unable to load games
            </p>
            <p className="text-gray-400 text-sm font-inter mb-5">
              Make sure the backend server is running and reachable, then try again.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="btn-primary text-sm px-6 py-2.5"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading or populated game rows */}
        {!isError && (isLoading || hasAnyGames) &&
          sections.map(({ key, title, link }) => {
            const games = homeData?.[key] || [];
            if (!isLoading && games.length === 0) return null;
            return (
              <GameRow
                key={key}
                title={title}
                games={games}
                isLoading={isLoading}
                viewAllLink={link}
              />
            );
          })}

        {/* Empty state when API succeeded with 0 games */}
        {!isLoading && !isError && !hasAnyGames && (
          <div className="mb-8 rounded-2xl border border-game-border bg-game-card px-6 py-12 text-center">
            <div className="text-5xl mb-3">🎮</div>
            <p className="text-white font-orbitron font-bold text-lg mb-2">
              No games available yet
            </p>
            <p className="text-gray-400 text-sm font-inter">
              Import games from GameMonetize or upload one from the Developer Portal to populate the arena.
            </p>
          </div>
        )}

        {/* Categories */}
        {categories.length > 0 && (
          <section className="py-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-1 h-6 bg-primary-600 rounded-full" />
              <h2 className="section-title">Browse Categories</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
              {categories.map((cat, i) => (
                <CategoryCard key={cat._id} category={cat} index={i} />
              ))}
            </div>
          </section>
        )}

        {/* Category-specific rows */}
        {homeData?.categoryRows
          ?.filter((row) => row.games.length > 0)
          .map((row) => (
            <GameRow
              key={row.category}
              title={`${CATEGORY_ICONS[row.category] || '🎮'} ${row.category}`}
              games={row.games}
              viewAllLink={`/games?category=${row.category}`}
            />
          ))}
      </div>
    </div>
  );
}
