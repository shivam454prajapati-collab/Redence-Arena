import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getGames } from '../api/gamesApi.js';
import { getCategories } from '../api/categoriesApi.js';
import GameGrid from '../components/game/GameGrid.jsx';
import Pagination from '../components/ui/Pagination.jsx';

const SORT_OPTIONS = [
  { value: '-createdAt', label: 'Newest' },
  { value: '-plays', label: 'Most Played' },
  { value: '-rating', label: 'Top Rated' },
  { value: 'title', label: 'A-Z' },
];

export default function GamesPage() {
  const [params, setParams] = useSearchParams();
  const page = parseInt(params.get('page') || '1');
  const category = params.get('category') || '';
  const sort = params.get('sort') || '-createdAt';

  const { data, isLoading } = useQuery({
    queryKey: ['games', { page, category, sort }],
    queryFn: () => getGames({ page, limit: 20, category, sort }).then((r) => r.data.data),
    keepPreviousData: true,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => getCategories().then((r) => r.data.data.categories),
  });

  const updateParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    next.delete('page');
    setParams(next);
  };

  return (
    <div className="page-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-black text-white font-orbitron mb-1">
          All <span className="text-gradient">Games</span>
        </h1>
        {data && (
          <p className="text-gray-500 font-inter text-sm">{data.pagination.total.toLocaleString()} games available</p>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        {/* Category filter */}
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => updateParam('category', '')}
            className={`px-4 py-2 rounded-xl text-sm font-medium font-inter transition-all ${
              !category ? 'bg-primary-600 text-white' : 'bg-game-card border border-game-border text-gray-400 hover:text-white'
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              onClick={() => updateParam('category', cat.name)}
              className={`px-4 py-2 rounded-xl text-sm font-medium font-inter transition-all ${
                category === cat.name ? 'bg-primary-600 text-white' : 'bg-game-card border border-game-border text-gray-400 hover:text-white hover:border-primary-600'
              }`}
            >
              {cat.icon || '🎮'} {cat.name}
            </button>
          ))}
        </div>

        {/* Sort */}
        <select
          value={sort}
          onChange={(e) => updateParam('sort', e.target.value)}
          className="ml-auto bg-game-card border border-game-border text-gray-300 rounded-xl px-4 py-2 text-sm font-inter outline-none focus:border-primary-600"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      <GameGrid games={data?.games || []} isLoading={isLoading} />

      {data?.pagination && (
        <Pagination
          page={data.pagination.page}
          pages={data.pagination.pages}
          onPageChange={(p) => {
            const next = new URLSearchParams(params);
            next.set('page', p);
            setParams(next);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}
    </div>
  );
}
