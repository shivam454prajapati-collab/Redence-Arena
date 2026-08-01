import api from './axiosInstance.js';

export const getCategories = () => api.get('/categories');
