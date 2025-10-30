//src/pages/EditPostPage.js

import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import EditPostForm from '../components/EditPostForm';
import './EditPostPage.css';

const EditPostPage = () => {
  const { postId } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useSelector((state) => state.auth);

  const post = {
    id: parseInt(postId),
    title: 'Loading...',
    content: 'Loading...',
    categories: [],
    author_id: 1 // ЗАГЛУШКА - нужно заменить на реальные данные
  };

  // ДОБАВИТЬ ПРОВЕРКУ ПРАВ ЗДЕСЬ:
  if (post && currentUser?.id !== post.author_id && currentUser?.role !== 'admin') {
    return (
      <div className="error-page">
        <h2>Access Denied</h2>
        <p>You can only edit your own posts.</p>
        <button onClick={() => navigate('/')}>Go Home</button>
      </div>
    );
  }

  const handleSave = () => {
    navigate(`/posts/${postId}`); // Возвращаем на страницу поста после сохранения
  };

  const handleCancel = () => {
    navigate(`/posts/${postId}`); // Возвращаем на страницу поста при отмене
  };

  // Здесь нужно будет получить данные поста по postId
  // Пока используем заглушку

  return (
    <div className="edit-post-page">
      <div className="edit-post-container">
        <h1>Edit Post</h1>
        <EditPostForm 
          post={post}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      </div>
    </div>
  );
};

export default EditPostPage;