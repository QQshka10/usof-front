// src/services/favoritesService.js
import api from './api';

export const favoritesService = {
  addFavorite: (postId) => api.post(`/posts/${postId}/favorite`),
  removeFavorite: (postId) => api.delete(`/posts/${postId}/favorite`),
  getUserFavorites: (userId) => api.get(`/users/${userId}/favorites`),
  checkFavorite: (postId) => api.get(`/posts/${postId}/favorite`), // если нужно проверять статус
};