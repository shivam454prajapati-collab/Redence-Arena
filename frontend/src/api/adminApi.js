import api from './axiosInstance.js';

export const adminGetStats = () => api.get('/admin/stats');
export const adminGetGames = (params) => api.get('/admin/games', { params });
export const adminCreateGame = (formData) => api.post('/admin/games', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const adminUpdateGame = (id, formData) => api.put(`/admin/games/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const adminDeleteGame = (id) => api.delete(`/admin/games/${id}`);
export const adminCreateCategory = (data) => api.post('/admin/categories', data);
export const adminDeleteCategory = (id) => api.delete(`/admin/categories/${id}`);
export const adminGetUsers = (params) => api.get('/admin/users', { params });
