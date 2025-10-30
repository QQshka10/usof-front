//src/components/EditPostForm.js

import React, { useState, useEffect } from 'react';
import { postsService } from '../services/postsService';
import { categoriesService } from '../services/categoriesService';
import './EditPostForm.css';

const EditPostForm = ({ post, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    categories: []
  });
  const [allCategories, setAllCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Предзаполняем форму данными поста
    setFormData({
      title: post.title || '',
      content: post.content || '',
      categories: post.categories || []
    });
    
    // Загружаем список категорий
    loadCategories();
  }, [post]);

  const loadCategories = async () => {
    try {
      const response = await categoriesService.getCategories();
      setAllCategories(response.data);
    } catch (err) {
      setError('Failed to load categories');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCategoryChange = (e) => {
    const options = Array.from(e.target.selectedOptions);
    const selectedCategories = options.map(option => parseInt(option.value));
    setFormData(prev => ({
      ...prev,
      categories: selectedCategories
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      setError(null);

      await postsService.updatePost(post.id, formData);
      onSave(); // Уведомляем родительский компонент
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="edit-post-form">
      <h3>Edit Post</h3>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title">Title</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className="form-input"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="content">Content</label>
          <textarea
            id="content"
            name="content"
            value={formData.content}
            onChange={handleChange}
            rows="8"
            className="form-textarea"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="categories">Categories</label>
          <select
            id="categories"
            multiple
            value={formData.categories}
            onChange={handleCategoryChange}
            className="form-select"
          >
            {allCategories.map(category => (
              <option key={category.id} value={category.id}>
                {category.title}
              </option>
            ))}
          </select>
          <small>Hold Ctrl to select multiple categories</small>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <div className="form-actions">
          <button
            type="button"
            onClick={onCancel}
            className="cancel-btn"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="save-btn"
            disabled={loading}
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditPostForm;