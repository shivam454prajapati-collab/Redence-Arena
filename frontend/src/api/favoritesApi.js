import api from './axiosInstance.js';

export const getFavorites = () => api.get('/favorites');
export const addFavorite = (gameId) => api.post('/favorites', { gameId });
export const removeFavorite = (gameId) => api.delete(`/favorites/${gameId}`);
export const checkFavorite = (gameId) => api.get(`/favorites/check/${gameId}`);
