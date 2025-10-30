// web/src/redux/thunks/commentsThunks.js
import { commentsService } from '../../services/commentsService';
import {
  fetchCommentsStart,
  fetchCommentsSuccess,
  fetchCommentsFailure,
  addComment,
  updateComment,
  deleteComment,
} from '../slices/commentsSlice';

export const fetchComments = (postId) => async (dispatch) => {
  try {
    dispatch(fetchCommentsStart());
    
    const response = await commentsService.getCommentsByPost(postId);
    
    dispatch(fetchCommentsSuccess(response.data));
    
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Failed to fetch comments';
    dispatch(fetchCommentsFailure(errorMessage));
    throw error;
  }
};

export const createComment = (postId, commentData) => async (dispatch) => {
  try {
    const response = await commentsService.createComment(postId, commentData);
    
    dispatch(addComment(response.data));
    
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Failed to create comment';
    throw new Error(errorMessage);
  }
};

export const updateCommentById = (commentId, updateData) => async (dispatch) => {
  try {
    const response = await commentsService.updateComment(commentId, updateData);
    
    dispatch(updateComment({ id: commentId, ...updateData }));
    
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Failed to update comment';
    throw new Error(errorMessage);
  }
};

export const deleteCommentById = (commentId) => async (dispatch) => {
  try {
    await commentsService.deleteComment(commentId);
    
    dispatch(deleteComment(commentId));
    
    return { message: 'Comment deleted successfully' };
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Failed to delete comment';
    throw new Error(errorMessage);
  }
};