import { useQuery } from '@tanstack/react-query';
import { getHomepageData } from '../api/gamesApi.js';
import { getCategories } from '../api/categoriesApi.js';
import GameRow from '../components/game/GameRow.jsx';
import CategoryCard from '../components/game/CategoryCard.jsx';

const CATEGORY_ICONS = {
  Action: '⚔️', Adventure: '🗺️', Puzzle: '🧩', Racing: '🏎️',
  Sports: '⚽', Arcade: '🕹️', Strategy: '♟️', Shooter: '🎯',
};

export default function HomePage() {
  const { data: homeData, isLoading } = useQuery({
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

  return (
    <div className="page-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white font-orbitron mb-2">
          Welcome to <span className="text-gradient">Redence Arena</span>
        </h1>
        <p className="text-gray-500 font-inter">Discover and play your favorite HTML5 games</p>
      </div>

      {sections.map(({ key, title, link }) => (
        <GameRow
          key={key}
          title={title}
          games={homeData?.[key] || []}
          isLoading={isLoading}
          viewAllLink={link}
        />
      ))}

      {/* Categories */}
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

      {/* Category-specific rows */}
      {homeData?.categoryRows?.filter((row) => row.games.length > 0).map((row) => (
        <GameRow
          key={row.category}
          title={`${CATEGORY_ICONS[row.category] || '🎮'} ${row.category}`}
          games={row.games}
          viewAllLink={`/games?category=${row.category}`}
        />
      ))}
    </div>
  );
}
