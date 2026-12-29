import api from './axiosInstance.js';

export const getGameComments = (slug, params = {}) =>
  api.get(`/comments/game/${encodeURIComponent(slug)}`, { params });

export const addGameComment = (slug, payload) =>
  api.post(`/comments/game/${encodeURIComponent(slug)}`, payload);

export const deleteGameComment = (commentId) =>
  api.delete(`/comments/${encodeURIComponent(commentId)}`);
