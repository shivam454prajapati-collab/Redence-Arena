import GameCard from './GameCard.jsx';
import SkeletonCard from '../ui/SkeletonCard.jsx';

export default function GameGrid({ games = [], isLoading = false, skeletonCount = 12, cols = 'default' }) {
  const colsClass = {
    default: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5',
    compact: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4',
    wide: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  }[cols] || 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5';

  if (isLoading) {
    return (
      <div className={`grid ${colsClass} gap-4`}>
        {Array.from({ length: skeletonCount }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (!games.length) {
    return (
      <div className="text-center py-16">
        <div className="text-6xl mb-4">🎮</div>
        <p className="text-gray-400 font-inter">No games found</p>
      </div>
    );
  }

  return (
    <div className={`grid ${colsClass} gap-4`}>
      {games.map((game, i) => (
        <GameCard key={game._id} game={game} index={i} />
      ))}
    </div>
  );
}
