// src/pages/NewPostPage.js
import React from 'react';
import { useNavigate } from 'react-router-dom';
import CreatePostForm from '../components/CreatePostForm';
import './NewPostPage.css';

const NewPostPage = () => {
  const navigate = useNavigate();

  const handleSave = (postId) => {
    // Навигация на страницу созданного поста
    navigate(`/posts/${postId}`);
  };

  const handleCancel = () => {
    // Навигация назад или на главную
    navigate(-1);
  };

  return (
    <div className="new-post-page">
      <div className="new-post-container">
        <h1>Create New Post</h1>
        <CreatePostForm 
          onSave={handleSave}
          onCancel={handleCancel}
        />
      </div>
    </div>
  );
};

export default NewPostPage;