// store.js

import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import postsReducer from './slices/postsSlice';
import usersReducer from './slices/usersSlice';
import categoriesReducer from './slices/categoriesSlice'; // ДОБАВИТЬ
import commentsReducer from './slices/commentsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    posts: postsReducer,
    users: usersReducer,
    categories: categoriesReducer,
    comments: commentsReducer, // ДОБАВИТЬ
  },
  devTools: process.env.NODE_ENV !== 'production',
});