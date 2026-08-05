import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as favoritesApi from '../api/favoritesApi.js';
import useAuthStore from '../store/authStore.js';
import useGameStore from '../store/gameStore.js';

export const useFavorites = () => {
  const { user, isAuthenticated } = useAuthStore();
  const canFavorite = isAuthenticated && user?.role !== 'admin';
  const { favoriteIds, setFavoriteIds, toggleFavoriteId, isFavorited } = useGameStore();
  const queryClient = useQueryClient();

  const { data: favorites = [], isLoading } = useQuery({
    queryKey: ['favorites'],
    queryFn: () => favoritesApi.getFavorites().then((r) => {
      const games = r.data.data.games;
      setFavoriteIds(games.map((g) => g._id));
      return games;
    }),
    enabled: canFavorite,
  });

  const addMutation = useMutation({
    mutationFn: favoritesApi.addFavorite,
    onMutate: (gameId) => toggleFavoriteId(gameId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['favorites'] }),
    onError: (_, gameId) => toggleFavoriteId(gameId), // revert
  });

  const removeMutation = useMutation({
    mutationFn: favoritesApi.removeFavorite,
    onMutate: (gameId) => toggleFavoriteId(gameId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['favorites'] }),
    onError: (_, gameId) => toggleFavoriteId(gameId), // revert
  });

  const toggleFavorite = (gameId) => {
    if (!canFavorite) return;
    if (isFavorited(gameId)) {
      removeMutation.mutate(gameId);
    } else {
      addMutation.mutate(gameId);
    }
  };

  return { favorites, isLoading, isFavorited, toggleFavorite };
};
