import { useQuery } from '@tanstack/react-query';
import { searchGames } from '../api/searchApi.js';
import { useDebounce } from './useDebounce.js';

export const useSearch = (query, options = {}) => {
  const debouncedQuery = useDebounce(query, 400);

  return useQuery({
    queryKey: ['search', debouncedQuery, options],
    queryFn: () => searchGames({ q: debouncedQuery, ...options }).then((r) => r.data.data),
    enabled: debouncedQuery.trim().length > 1,
    keepPreviousData: true,
    staleTime: 30 * 1000,
  });
};
