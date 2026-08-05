import api from './axiosInstance.js';

export const adminGetStats = () => api.get('/admin/stats');
export const adminGetGames = (params) => api.get('/admin/games', { params });
export const adminCreateGame = (formData) => api.post('/admin/games', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const adminUpdateGame = (id, formData) => api.put(`/admin/games/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const adminDeleteGame = (id) => api.delete(`/admin/games/${id}`);
export const adminCreateCategory = (data) => api.post('/admin/categories', data);
export const adminDeleteCategory = (id) => api.delete(`/admin/categories/${id}`);
export const adminGetUsers = (params) => api.get('/admin/users', { params });

// Developer Applications
export const adminGetPendingDevelopers = () => api.get('/admin/developers/pending');
export const adminApproveDeveloper = (id) => api.put(`/admin/developers/${id}/approve`);
export const adminRejectDeveloper = (id, reason) => api.put(`/admin/developers/${id}/reject`, { reason });

// Pending Game Review
export const adminGetPendingGames = () => api.get('/admin/games/pending');
export const adminApproveGame = (id) => api.put(`/admin/games/${id}/approve`);
export const adminRejectGame = (id, reason) => api.put(`/admin/games/${id}/reject`, { reason });
export const adminDisableGame = (id) => api.put(`/admin/games/${id}/disable`);

