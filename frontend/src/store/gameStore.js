import { create } from 'zustand';

const useGameStore = create((set, get) => ({
  // Currently playing game
  currentGame: null,
  setCurrentGame: (game) => set({ currentGame: game }),

  // Recently played (local cache, max 10)
  recentlyPlayed: [],
  addToRecentlyPlayed: (game) =>
    set((state) => {
      const filtered = state.recentlyPlayed.filter((g) => g._id !== game._id);
      return { recentlyPlayed: [game, ...filtered].slice(0, 10) };
    }),

  // Search
  searchQuery: '',
  setSearchQuery: (q) => set({ searchQuery: q }),

  // Active category filter
  activeCategory: '',
  setActiveCategory: (cat) => set({ activeCategory: cat }),

  // Favorites (local mirror for instant UI)
  favoriteIds: new Set(),
  setFavoriteIds: (ids) => set({ favoriteIds: new Set(ids) }),
  toggleFavoriteId: (id) =>
    set((state) => {
      const next = new Set(state.favoriteIds);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return { favoriteIds: next };
    }),
  isFavorited: (id) => get().favoriteIds.has(id),
}));

export default useGameStore;
