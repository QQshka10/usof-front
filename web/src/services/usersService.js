import api from './api';

export const usersService = {
  getUsers: () => api.get('/users'),
  getUser: (id) => api.get(`/users/${id}`),
  updateUser: (id, data) => api.patch(`/users/${id}`, data),
  uploadAvatar: (formData) => api.patch('/users/avatar-upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
};