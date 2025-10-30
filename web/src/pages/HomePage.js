import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import PostList from '../components/PostList';
import { fetchPosts } from '../redux/thunks/postsThunks';
import { fetchCategories } from '../redux/thunks/categoriesThunks';
import Pagination from '../components/Pagination';
import './HomePage.css';

const HomePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { posts, pagination } = useSelector((state) => state.posts);
  const { categories } = useSelector((state) => state.categories);
  const { user } = useSelector((state) => state.auth);
  
  // Получаем параметры из URL
  const searchParams = new URLSearchParams(location.search);
  const urlPage = parseInt(searchParams.get('page')) || 1;
  const urlSort = searchParams.get('sort') || 'newest';
  const urlCategory = searchParams.get('category') || 'all';
  const urlStatus = searchParams.get('status') || 'all';
  const urlSearch = searchParams.get('search') || '';

  const [sortBy, setSortBy] = useState(urlSort);
  const [filterCategory, setFilterCategory] = useState(urlCategory);
  const [filterStatus, setFilterStatus] = useState(urlStatus);
  const [currentPage, setCurrentPage] = useState(urlPage);
  const limit = 10;

  // Функция обновления URL
  const updateURL = (page, sort, category, status, search = '') => {
    const params = new URLSearchParams();
    if (page > 1) params.set('page', page);
    if (sort !== 'newest') params.set('sort', sort);
    if (category !== 'all') params.set('category', category);
    if (status !== 'all') params.set('status', status);
    if (search) params.set('search', search);
    
    navigate({
      pathname: location.pathname,
      search: params.toString()
    }, { replace: true });
  };

  // Функция загрузки постов
  const loadPosts = async (page = 1) => {
    try {
      const params = {
        page: page,
        limit: limit,
        sort: getBackendSortParam(sortBy),
        ...(filterCategory !== 'all' && { category: filterCategory }),
        ...(filterStatus !== 'all' && { status: filterStatus }),
        ...(urlSearch && { search: urlSearch }),
      };
      
      console.log('Loading posts with params:', params);
      await dispatch(fetchPosts(params));
      setCurrentPage(page);
      
      updateURL(page, sortBy, filterCategory, filterStatus, urlSearch);
    } catch (error) {
      console.error('Failed to load posts:', error);
    }
  };

  // Загружаем категории при монтировании
  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  // Загружаем посты при изменении параметров
  useEffect(() => {
    loadPosts(1);
  }, [sortBy, filterCategory, filterStatus, urlSearch]);

  // Обработка изменения page в URL
  useEffect(() => {
    if (urlPage !== currentPage) {
      loadPosts(urlPage);
    }
  }, [urlPage]);

  // Преобразуем frontend сортировку в backend параметры
  const getBackendSortParam = (sort) => {
    const sortMap = {
      'newest': 'date_desc',
      'oldest': 'date_asc', 
      'likes': 'likes_desc',
      'comments': 'comments_desc',
      'popular': 'likes_desc'
    };
    return sortMap[sort] || 'date_desc';
  };

  // Фильтруем посты по правам доступа на клиенте
  const getVisiblePosts = () => {
    if (!posts) return [];

    return posts.filter(post => {
      if (user?.role === 'admin') return true;
      if (post.status === 'active') return true;
      if (user?.id === post.author_id) return true;
      return false;
    });
  };

  const visiblePosts = getVisiblePosts();

  // Сортируем посты на клиенте
  const getSortedPosts = (postsToSort) => {
    if (!postsToSort) return [];
    
    return [...postsToSort].sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.created_at) - new Date(a.created_at);
        case 'oldest':
          return new Date(a.created_at) - new Date(b.created_at);
        case 'likes':
          return (b.likes_count || 0) - (a.likes_count || 0);
        case 'comments':
          return (b.comments_count || 0) - (a.comments_count || 0);
        default:
          return new Date(b.created_at) - new Date(a.created_at);
      }
    });
  };

  const sortedPosts = getSortedPosts(visiblePosts);

  // Обработчики изменений
  const handleSortChange = (newSort) => {
    setSortBy(newSort);
    setCurrentPage(1);
  };

  const handleCategoryChange = (newCategory) => {
    setFilterCategory(newCategory);
    setCurrentPage(1);
  };

  const handleStatusChange = (newStatus) => {
    setFilterStatus(newStatus);
    setCurrentPage(1);
  };

  // Очистка поиска
  const clearSearch = () => {
    const params = new URLSearchParams(location.search);
    params.delete('search');
    params.delete('page');
    navigate({ 
      pathname: '/', 
      search: params.toString() 
    });
  };

  // Получаем отображаемые названия
  const getSortDisplayName = () => {
    const sortNames = {
      'newest': 'Newest',
      'oldest': 'Oldest', 
      'likes': 'Most Liked',
      'comments': 'Most Comments',
      'popular': 'Most Popular'
    };
    return sortNames[sortBy] || 'Newest';
  };

  const getCategoryName = (categoryId) => {
    if (categoryId === 'all') return 'All Categories';
    const category = categories?.find(cat => cat.id === categoryId);
    return category?.title || `Category ${categoryId}`;
  };

  const getStatusName = (status) => {
    const statusNames = {
      'all': 'All Statuses',
      'active': 'Active Only',
      'inactive': 'Hidden Only'
    };
    return statusNames[status] || status;
  };

  // Сброс всех фильтров
  const resetAllFilters = () => {
    setSortBy('newest');
    setFilterCategory('all');
    setFilterStatus('all');
    setCurrentPage(1);
    clearSearch();
  };

  const hasActiveFilters = sortBy !== 'newest' || filterCategory !== 'all' || filterStatus !== 'all' || urlSearch;

  return (
    <div className="home-page">
      <div className="home-header">
        <h1>
          {urlSearch ? `Search results for "${urlSearch}"` : 'Recent Posts'}
          {urlSearch && (
            <button onClick={clearSearch} className="clear-search-btn">
              ✕ Clear search
            </button>
          )}
        </h1>
        
        {/* Информация о текущих фильтрах */}
        <div className="current-filters">
          <span className="filter-info">
            Page {currentPage} • 
            <strong> {getSortDisplayName()}</strong>
            {filterCategory !== 'all' && (
              <> • <strong>{getCategoryName(filterCategory)}</strong></>
            )}
            {filterStatus !== 'all' && (
              <> • <strong>{getStatusName(filterStatus)}</strong></>
            )}
            {user?.role === 'admin' && posts && visiblePosts.length !== posts.length && (
              <> • <span className="admin-filter">({posts.length - visiblePosts.length} hidden)</span></>
            )}
          </span>
        </div>

        {/* Панель фильтров и сортировки */}
        <div className="filters-container">
          {/* Сортировка */}
          <div className="filter-group">
            <label htmlFor="sort">Sort by:</label>
            <select 
              id="sort"
              value={sortBy} 
              onChange={(e) => handleSortChange(e.target.value)}
              className="filter-select"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="likes">Most Liked</option>
              <option value="comments">Most Comments</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>

          {/* Фильтр по категориям */}
          <div className="filter-group">
            <label htmlFor="category">Category:</label>
            <select 
              id="category"
              value={filterCategory} 
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="filter-select"
              disabled={!categories || categories.length === 0}
            >
              <option value="all">All Categories</option>
              {categories?.map(category => (
                <option key={category.id} value={category.id}>
                  {category.title} {category.posts_count ? `(${category.posts_count})` : ''}
                </option>
              ))}
            </select>
            {(!categories || categories.length === 0) && (
              <small className="filter-help">Loading categories...</small>
            )}
          </div>

          {/* Фильтр по статусу (только для админов) */}
          {user?.role === 'admin' && (
            <div className="filter-group">
              <label htmlFor="status">Status:</label>
              <select 
                id="status"
                value={filterStatus} 
                onChange={(e) => handleStatusChange(e.target.value)}
                className="filter-select"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active Only</option>
                <option value="inactive">Hidden Only</option>
              </select>
            </div>
          )}

          {/* Кнопка сброса фильтров */}
          {hasActiveFilters && (
            <div className="filter-group">
              <button 
                onClick={resetAllFilters}
                className="reset-filters-btn"
                title="Reset all filters to default"
              >
                ✕ Clear All
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Список постов */}
      <PostList posts={sortedPosts} />
      
      {/* Пагинация */}
      {posts && posts.length > 0 && (
        <Pagination 
          currentPage={currentPage}
          hasNextPage={pagination?.hasNextPage || false}
          onPageChange={loadPosts}
        />
      )}
      
      {/* Информация о результате */}
      <div className="pagination-info">
        {sortedPosts && sortedPosts.length > 0 ? (
          <>
            <p>
              Showing <strong>{sortedPosts.length}</strong> posts on page {currentPage}
              {urlSearch && (
                <span className="search-note"> for "<strong>{urlSearch}</strong>"</span>
              )}
              {sortedPosts.length !== posts?.length && user?.role === 'admin' && (
                <span className="admin-note">
                  {' '}({posts.length - sortedPosts.length} hidden from regular users)
                </span>
              )}
            </p>
          </>
        ) : (
          <div className="no-posts">
            <h3>No posts found</h3>
            <p>
              {hasActiveFilters 
                ? "Try changing your filters or create the first post!" 
                : "Be the first to create a post!"}
            </p>
            {hasActiveFilters && (
              <button onClick={resetAllFilters} className="reset-filters-btn">
                Reset Filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;