import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSearch } from '../hooks/useSearch.js';
import GameGrid from '../components/game/GameGrid.jsx';
import Spinner from '../components/ui/Spinner.jsx';

export default function SearchPage() {
  const [params] = useSearchParams();
  const initialQ = params.get('q') || '';
  const [query, setQuery] = useState(initialQ);

  useEffect(() => { setQuery(params.get('q') || ''); }, [params]);

  const { data, isLoading, isFetching } = useSearch(query);

  return (
    <div className="page-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white font-orbitron mb-4">Search <span className="text-gradient">Games</span></h1>
        <div className="relative max-w-xl">
          <input
            id="search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, category, or tag..."
            className="input-field pr-12 text-base"
            autoFocus
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {isFetching ? (
              <Spinner size="sm" />
            ) : (
              <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            )}
          </div>
        </div>
      </div>

      {query.trim().length > 1 && (
        <div>
          {data && (
            <p className="text-gray-500 text-sm font-inter mb-4">
              {data.pagination.total} results for <span className="text-white">"{query}"</span>
            </p>
          )}
          <GameGrid games={data?.games || []} isLoading={isLoading} skeletonCount={8} />
          {data?.games?.length === 0 && !isLoading && (
            <div className="text-center py-16">
              <div className="text-6xl mb-4">🔍</div>
              <p className="text-white font-semibold font-inter text-lg mb-2">No results found</p>
              <p className="text-gray-500 font-inter">Try a different search term</p>
            </div>
          )}
        </div>
      )}

      {query.trim().length <= 1 && (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">🎮</div>
          <p className="text-gray-400 font-inter">Start typing to search for games...</p>
        </div>
      )}
    </div>
  );
}
