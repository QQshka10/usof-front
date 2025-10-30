// web/src/redux/thunks/postsThunks.js
import { postsService } from '../../services/postsService';
import {
  fetchPostsStart,
  fetchPostsSuccess,
  fetchPostsFailure,
  createPostStart,        // ДОБАВИТЬ
  createPostSuccess,      // ДОБАВИТЬ  
  createPostFailure,      // ДОБАВИТЬ
} from '../slices/postsSlice';


export const createPost = (postData) => async (dispatch) => {
  try {
    dispatch(createPostStart());
    
    const response = await postsService.createPost(postData);
    
    dispatch(createPostSuccess(response.data));
    
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Failed to create post';
    dispatch(createPostFailure(errorMessage));
    throw error;
  }
};


export const fetchPosts = (params = {}) => async (dispatch) => {
  try {
    dispatch(fetchPostsStart());
    
    const response = await postsService.getPosts(params);
    const posts = response.data;
    const limit = params.limit || 10;
    
    // Определяем есть ли следующая страница
    const hasNextPage = posts.length === limit;

    dispatch(fetchPostsSuccess({
      posts: posts,
      pagination: {
        currentPage: params.page || 1,
        hasNextPage: hasNextPage,
        limit: limit
      }
    }));
    
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Failed to fetch posts';
    dispatch(fetchPostsFailure(errorMessage));
    throw error;
  }
};

export const fetchPostById = (id) => async (dispatch) => {
  try {
    dispatch(fetchPostsStart());
    
    const response = await postsService.getPost(id);
    
    dispatch(fetchPostsSuccess({
      posts: [response.data],
      pagination: { 
        currentPage: 1, 
        hasNextPage: false, 
        limit: 1 
      }
    }));
    
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Failed to fetch post';
    dispatch(fetchPostsFailure(errorMessage));
    throw error;
  }
};