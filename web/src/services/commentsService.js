// web/src/services/commentsService.js
import api from './api';

export const commentsService = {
  getCommentsByPost: (postId, params = {}) => 
    api.get(`/posts/${postId}/comments`, { params }),
  createComment: (postId, data) => api.post(`/posts/${postId}/comments`, data),
  updateComment: (commentId, data) => api.patch(`/comments/${commentId}`, data),
  deleteComment: (commentId) => api.delete(`/comments/${commentId}`),
  getUserComments: (userId) => api.get(`/users/${userId}/comments`),
  changeCommentStatus: (commentId, status) => 
    api.patch(`/comments/${commentId}/status`, { status }),
};