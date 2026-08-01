import api from './axiosInstance.js';

export const getGames = (params) => api.get('/games', { params });
export const getGameBySlug = (slug) => api.get(`/games/${slug}`);
export const getTrending = (limit) => api.get('/games/trending', { params: { limit } });
export const getPopular = (limit) => api.get('/games/popular', { params: { limit } });
export const getNewReleases = (limit) => api.get('/games/new', { params: { limit } });
export const getFeatured = () => api.get('/games/featured');
export const getHomepageData = () => api.get('/games/homepage');
