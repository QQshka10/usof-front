import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import EditPostForm from './EditPostForm';
import { favoritesService } from '../services/favoritesService';
import { likesService } from '../services/likesService';
import { reportsService } from '../services/reportsService';
import './PostCard.css';

// Функции шеринга
const shareOnFacebook = (postId, title, authorName) => {
  const url = `${window.location.origin}/posts/${postId}`;
  const text = `${title} - Author: ${authorName} #ProfitClub #Finance`;
  window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank', 'width=600,height=400');
};

const shareOnTwitter = (postId, title, authorName) => {
  const url = `${window.location.origin}/posts/${postId}`;
  const shortTitle = title.length > 100 ? title.substring(0, 97) + '...' : title;
  const text = `${shortTitle} by ${authorName} #ProfitClub #Finance ${url}`;
  window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank', 'width=600,height=400');
};

const PostCard = ({ post, onPostUpdated }) => {
  const { user } = useSelector((state) => state.auth);
  const [showEditForm, setShowEditForm] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likes_count || 0);
  const [userLiked, setUserLiked] = useState(false);
  const [liking, setLiking] = useState(false);
  const [reporting, setReporting] = useState(false);
  
  // Проверяем можно ли редактировать пост
  const canEditPost = user && (user.role === 'admin' || user.id === post.author_id);

  // Проверяем сохранен ли пост при загрузке
  useEffect(() => {
    checkIfFavorite();
    checkIfLiked();
  }, [post.id, user]);

  const checkIfFavorite = async () => {
    if (!user) return;
    
    try {
      const response = await favoritesService.getUserFavorites(user.id);
      const isFav = response.data.some(fav => fav.id === post.id);
      setIsFavorite(isFav);
    } catch (err) {
      console.error('Failed to check favorite status:', err);
    }
  };

  const checkIfLiked = async () => {
    if (!user) return;
    
    try {
      const response = await likesService.getPostLikes(post.id);
      // Проверяем лайкнул ли текущий пользователь этот пост
      const userLike = response.data.find(like => like.user_id === user.id);
      setUserLiked(!!userLike);
      setLikesCount(response.data.length);
    } catch (err) {
      console.error('Failed to check like status:', err);
    }
  };

  // Функция для репорта поста
  const handleReportPost = async () => {
    if (!user) return;
    
    const reason = prompt('Please describe the issue with this post:');
    if (!reason || !reason.trim()) return;

    try {
      setReporting(true);
      await reportsService.createReport({
        target_type: 'post',
        target_id: post.id,
        reason: reason.trim()
      });
      alert('Thank you for reporting. We will review this post.');
    } catch (error) {
      console.error('Failed to report post:', error);
      alert('Failed to submit report. Please try again.');
    } finally {
      setReporting(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getAuthorName = () => {
    if (post.author_login) return post.author_login;
    if (post.author?.login) return post.author.login;
    if (post.author_name) return post.author_name;
    if (post.author) return post.author;
    return 'You';
  };

  const getAuthorInitial = () => {
    const name = getAuthorName();
    return name ? name.charAt(0).toUpperCase() : 'U';
  };

  const getContentPreview = () => {
    if (!post.content) return 'No content available...';
    
    const plainText = post.content.replace(/<[^>]*>/g, '');
    return plainText.length > 150 ? plainText.substring(0, 150) + '...' : plainText;
  };

  const getPostImage = () => {
    if (post.image_url) {
      return (
        <div className="post-image">
          <img src={post.image_url} alt={post.title} />
        </div>
      );
    }
    return null;
  };

  const getStatusBadge = () => {
    if (user?.role !== 'admin') return null;

    if (post.status === 'inactive') {
      return <span className="status-badge inactive">Hidden</span>;
    }
    if (post.locked) {
      return <span className="status-badge locked">Locked</span>;
    }
    return null;
  };

  const canViewPost = () => {
    if (post.status === 'active') return true;
    
    if (post.status === 'inactive') {
      if (user?.role === 'admin') return true;
      if (user?.id === post.author_id) return true;
      return false;
    }
    
    return true;
  };

  // Функция для сохранения/удаления из избранного
  const toggleFavorite = async () => {
    if (!user) return;
    
    try {
      setFavoriteLoading(true);
      
      if (isFavorite) {
        await favoritesService.removeFavorite(post.id);
        setIsFavorite(false);
      } else {
        await favoritesService.addFavorite(post.id);
        setIsFavorite(true);
      }
    } catch (err) {
      console.error('Failed to toggle favorite:', err);
    } finally {
      setFavoriteLoading(false);
    }
  };

  // Функция для лайка поста
  const handleLikePost = async () => {
    if (!user) return;
    
    try {
      setLiking(true);
      
      if (userLiked) {
        await likesService.removePostLike(post.id);
        setLikesCount(prev => prev - 1);
        setUserLiked(false);
      } else {
        await likesService.likePost(post.id, 'like');
        setLikesCount(prev => prev + 1);
        setUserLiked(true);
      }
    } catch (error) {
      console.error('Failed to like post:', error);
    } finally {
      setLiking(false);
    }
  };

  const renderPostContent = () => {
    if (!canViewPost()) {
      return (
        <div className="hidden-post">
          <div className="hidden-post-icon">👁️</div>
          <h3>This post is hidden</h3>
          <p>Only admins and the author can view this content</p>
        </div>
      );
    }

    return (
      <>
        {/* Изображение поста (если есть) */}
        {getPostImage()}

        {/* Заголовок и мета-информация */}
        <div className="post-header">
          <Link to={`/posts/${post.id}`} className="post-title">
            <h2>{post.title || 'Untitled Post'}</h2>
          </Link>
          
          <div className="post-meta">
            <div className="author-info">
              <div className="author-avatar">
                {getAuthorInitial()}
              </div>
              <div className="author-details">
                <span className="author-name">{getAuthorName()}</span>
                <span className="post-date">
                  {post.created_at ? formatDate(post.created_at) : 'Unknown date'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Краткое содержание */}
        <div className="post-content-preview">
          <p>{getContentPreview()}</p>
        </div>

        {/* Статистика */}
        <div className="post-stats">
          <div className="stat" title="Likes">
            <button 
              onClick={handleLikePost}
              disabled={liking || !user}
              className={`like-stat-btn ${userLiked ? 'liked' : ''}`}
            >
              <span className="stat-icon">👍</span>
              <span className="stat-count">{likesCount}</span>
            </button>
          </div>
          <div className="stat" title="Comments">
            <span className="stat-icon">💬</span>
            <span className="stat-count">{post.comments_count || 0}</span>
          </div>
        </div>

        {/* Действия */}
        <div className="post-actions">
          {/* Кнопки шеринга */}
          <div className="share-buttons">
            <button 
              onClick={() => shareOnFacebook(post.id, post.title, getAuthorName())}
              className="share-btn facebook-share"
              title="Share on Facebook"
            >
              📘 Facebook
            </button>
            <button 
              onClick={() => shareOnTwitter(post.id, post.title, getAuthorName())}
              className="share-btn twitter-share"
              title="Share on Twitter"
            >
              🐦 Twitter
            </button>
          </div>

          {/* Кнопка сохранения */}
          {user && (
            <button 
              onClick={toggleFavorite}
              disabled={favoriteLoading}
              className={`favorite-btn ${isFavorite ? 'favorited' : ''}`}
              title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              {favoriteLoading ? '⭐' : (isFavorite ? '★' : '☆')}
              {favoriteLoading ? '' : (isFavorite ? ' Unsave' : ' Save')}
            </button>
          )}

          {/* Кнопка репорта */}
          {user && user.id !== post.author_id && (
            <button 
              onClick={handleReportPost}
              disabled={reporting}
              className="report-btn"
              title="Report this post"
            >
              {reporting ? '⏳' : '❗'} Report
            </button>
          )}
          
          {/* Кнопка редактирования */}
          {canEditPost && !showEditForm && (
            <button 
              onClick={() => setShowEditForm(true)}
              className="edit-post-btn"
            >
              ✏️ Edit
            </button>
          )}
        </div>

        {/* Форма редактирования */}
        {showEditForm && (
          <EditPostForm 
            post={post}
            onSave={() => {
              setShowEditForm(false);
              if (onPostUpdated) onPostUpdated();
            }}
            onCancel={() => setShowEditForm(false)}
          />
        )}
      </>
    );
  };

  return (
    <article className={`post-card ${!canViewPost() ? 'post-card-hidden' : ''}`}>
      {/* Статус бадж (только для админов) */}
      {getStatusBadge()}
      
      {renderPostContent()}
    </article>
  );
};

export default PostCard;