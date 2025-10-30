// src/components/CreatePostForm.js
import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createPost } from '../redux/thunks/postsThunks';
import { categoriesService } from '../services/categoriesService';
import { postsService } from '../services/postsService';
import './CreatePostForm.css'; // Используем те же стили что и для редактирования

const CreatePostForm = ({ onSave, onCancel }) => {
  const dispatch = useDispatch();
  const { loading, error } = useSelector(state => state.posts);
  
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    categories: []
  });
  const [allCategories, setAllCategories] = useState([]);
  const [localError, setLocalError] = useState(null);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const response = await categoriesService.getCategories();
      setAllCategories(response.data);
    } catch (err) {
      setLocalError('Failed to load categories');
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
            setLocalError(null);

            if (!formData.title.trim() || !formData.content.trim()) {
            setLocalError('Title and content are required');
            return;
            }

            // ПРЯМОЙ ВЫЗОВ API - гарантированно получим ID
            const response = await postsService.createPost(formData);
            console.log('Created post:', response.data); // Проверим что приходит
            console.log('API Response:', response); // ПОСМОТРИ ЧТО ЗДЕСЬ
            console.log('Response data:', response.data);
            console.log('Post ID:', response.data.postId); // ДОЛЖЕН БЫТЬ ЧИСЛО
            // Редирект с реальным ID
            onSave(response.data.postId);
            
        } catch (err) {
            setLocalError(err.response?.data?.message || `Failed to create post ${err}`);
        }
    };


  return (
    <div className="create-post-form">
      <h3>Create New Post</h3>
      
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
            placeholder="Enter post title..."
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
            placeholder="Write your post content here..."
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

        {(error || localError) && (
          <div className="error-message">
            {error || localError}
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
            {loading ? 'Creating...' : 'Create Post'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreatePostForm;