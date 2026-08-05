import api from './axiosInstance.js';

export const applyForDeveloper = async (data) => {
  const res = await api.post('/developer/apply', data);
  return res.data;
};

export const getDeveloperStatus = async () => {
  const res = await api.get('/developer/status');
  return res.data;
};

export const getDeveloperDashboard = async () => {
  const res = await api.get('/developer/dashboard');
  return res.data;
};

export const getDeveloperGames = async () => {
  const res = await api.get('/developer/games');
  return res.data;
};

export const uploadGame = async (formData, onUploadProgress) => {
  const res = await api.post('/developer/games/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
  });
  return res.data;
};

export const updateDeveloperGame = async (id, data) => {
  const res = await api.put(`/developer/games/${id}`, data);
  return res.data;
};

export const deleteDeveloperGame = async (id) => {
  const res = await api.delete(`/developer/games/${id}`);
  return res.data;
};
