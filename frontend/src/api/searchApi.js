import api from './axiosInstance.js';

export const searchGames = (params) => api.get('/search', { params });
