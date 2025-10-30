import api from './api';

export const postsService = {
  getPosts: (params = {}) => api.get('/posts', { params }),
  getPost: (id) => api.get(`/posts/${id}`),
  createPost: (data) => api.post('/posts', data),
  updatePost: (id, data) => api.patch(`/posts/${id}`, data),
  deletePost: (id) => api.delete(`/posts/${id}`),
  
  // Дополнительные методы для фильтрации
  getPostsByCategory: (categoryId) => api.get('/posts', { params: { category: categoryId } }),
  getPostsByUser: (userId) => api.get('/posts', { params: { author: userId } }),

  getPostsByUser: (userId, params = {}) => api.get(`/users/${userId}/posts`, { params }),
};