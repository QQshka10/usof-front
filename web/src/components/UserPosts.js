// src/components/UserPosts.js
import React, { useState, useEffect } from 'react';
import { postsService } from '../services/postsService';
import { categoriesService } from '../services/categoriesService';
import PostCard from './PostCard';
import './UserPosts.css';
// import './UserPosts.css';

const UserPosts = ({ userId }) => {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sortBy, setSortBy] = useState('newest'); // ДОБАВЛЕНО: состояние сортировки
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchUserPosts();
    fetchCategories();
  }, [userId, selectedCategory, sortBy]); // ДОБАВЛЕНО: sortBy в зависимости

  const sortPosts = (postsToSort, sortType) => {
    if (!postsToSort) return [];
    
    return [...postsToSort].sort((a, b) => {
      switch (sortType) {
        case 'newest':
          return new Date(b.created_at) - new Date(a.created_at);
        case 'oldest':
          return new Date(a.created_at) - new Date(b.created_at);
        case 'popular':
          return (b.likes_count || 0) - (a.likes_count || 0);
        case 'title':
          return (a.title || '').localeCompare(b.title || '');
        default:
          return new Date(b.created_at) - new Date(a.created_at);
      }
    });
  };

  const fetchUserPosts = async () => {
    try {
      setLoading(true);
      
      // 1. Получаем посты пользователя
      const response = await postsService.getPostsByUser(userId);
      let userPosts = response.data;
      
      // 2. Для каждого поста получаем категории отдельно
      const postsWithCategories = await Promise.all(
        userPosts.map(async (post) => {
          try {
            const postDetail = await postsService.getPost(post.id);
            return {
              ...post,
              categories: postDetail.data.categories || []
            };
          } catch (err) {
            console.error(`Failed to get categories for post ${post.id}:`, err);
            return { ...post, categories: [] };
          }
        })
      );
      
      console.log('Posts with categories:', postsWithCategories);
      
      let filteredPosts = postsWithCategories;
      
      // 3. Теперь фильтрация по категориям будет работать
      if (selectedCategory) {
        filteredPosts = postsWithCategories.filter(post => 
          post.categories?.some(cat => cat.id == selectedCategory)
        );
      }
      
      // 4. Сортировка
      filteredPosts = sortPosts(filteredPosts, sortBy);
      
      setPosts(filteredPosts);
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await categoriesService.getCategories();
      setCategories(response.data);
    } catch (err) {
      console.error('Failed to fetch categories', err);
    }
  };

  // ДОБАВЛЕНО: функция преобразования frontend сортировки в backend параметры
  const getBackendSortParam = (sort) => {
    const sortMap = {
      'newest': 'date_desc',
      'oldest': 'date_asc', 
      'popular': 'likes_desc',
      'title': 'title_asc'
    };
    return sortMap[sort] || 'date_desc';
  };

  const handleCategoryChange = (e) => {
    setSelectedCategory(e.target.value);
  };

  // ДОБАВЛЕНО: обработчик изменения сортировки
  const handleSortChange = (e) => {
    setSortBy(e.target.value);
  };


  if (loading) return <div className="loading">Loading posts...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="user-posts">
      {/* ДОБАВЛЕНО: панель фильтров и сортировки */}
      <div className="posts-controls">
        <div className="control-group">
          <label htmlFor="category-filter">Filter by category:</label>
          <select 
            id="category-filter"
            value={selectedCategory} 
            onChange={handleCategoryChange}
            className="category-filter"
          >
            <option value="">All Categories</option>
            {categories.map(category => (
              <option key={category.id} value={category.id}>
                {category.title}
              </option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <label htmlFor="sort-filter">Sort by:</label>
          <select 
            id="sort-filter"
            value={sortBy} 
            onChange={handleSortChange}
            className="sort-filter"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="popular">Most Popular</option>
            <option value="title">Title (A-Z)</option>
          </select>
        </div>
      </div>

      <div className="posts-list">
        {posts.length === 0 ? (
          <p className="no-posts">No posts found</p>
        ) : (
          posts.map(post => (
            <PostCard key={post.id} post={post} />
          ))
        )}
      </div>
    </div>
  );
};

export default UserPosts;