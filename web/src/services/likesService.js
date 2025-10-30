// web/src/services/likesService.js
import api from './api';

export const likesService = {
  // Лайки для постов
  likePost: (postId, type = 'like') => api.post(`/posts/${postId}/like`, { type }),
  getPostLikes: (postId) => api.get(`/posts/${postId}/like`),
  removePostLike: (postId) => api.delete(`/posts/${postId}/like`),
  
  // Лайки для комментариев
  likeComment: (commentId, type = 'like') => api.post(`/comments/${commentId}/like`, { type }),
  getCommentLikes: (commentId) => api.get(`/comments/${commentId}/like`),
  removeCommentLike: (commentId) => api.delete(`/comments/${commentId}/like`),
};