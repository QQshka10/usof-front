import api from './api';

export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => {
    // Если это FormData, не устанавливаем Content-Type (браузер сам установит с boundary)
    if (userData instanceof FormData) {
      return api.post('/auth/register', userData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
    }
    return api.post('/auth/register', userData);
  },
  logout: () => api.post('/auth/logout'),
  getProfile: () => api.get('/auth/profile'),
};