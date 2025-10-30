import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { postsService } from '../services/postsService';
import { commentsService } from '../services/commentsService';
import { reportsService } from '../services/reportsService';
import Comment from '../components/Comment';
import { likesService } from '../services/likesService';
import './PostPage.css';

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

const PostPage = () => {
  const { postId } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentsSort, setCommentsSort] = useState('likes_asc');
  const [loading, setLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reporting, setReporting] = useState(false);
  
  // Состояния для добавления комментария
  const [newComment, setNewComment] = useState('');
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentError, setCommentError] = useState(null);
  const [expandedComments, setExpandedComments] = useState(new Set());

  const [likesCount, setLikesCount] = useState(post?.likes?.length || 0);
  const [userLiked, setUserLiked] = useState(false);
  const [liking, setLiking] = useState(false);

  // Загрузка поста
  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true);
        setError(null);
        
        console.log('Fetching post with ID:', postId);
        const response = await postsService.getPost(postId);
        console.log('Post data received:', response.data);
        setPost(response.data);
      } catch (err) {
        console.error('Failed to fetch post:', err);
        setError(err.response?.data?.message || 'Failed to load post');
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [postId]);

  // Загрузка комментариев с сортировкой
  useEffect(() => { 
    const fetchComments = async () => {
      try {
        setCommentsLoading(true);
        const response = await commentsService.getCommentsByPost(postId, { sort: commentsSort });
        console.log('Comments with replies:', response.data);
        setComments(response.data);
      } catch (err) {
        console.error('Failed to fetch comments:', err);
      } finally {
        setCommentsLoading(false);
      }
    };

    if (postId) {
      fetchComments();
    }
  }, [postId, commentsSort]);

  // Функция для репорта поста
  const handleReportPost = async () => {
    if (!user) return;
    
    const reason = prompt('Please describe the issue with this post:');
    if (!reason || !reason.trim()) return;

    try {
      setReporting(true);
      await reportsService.createReport({
        target_type: 'post',
        target_id: postId,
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
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getAuthorInitial = (authorName) => {
    return authorName ? authorName.charAt(0).toUpperCase() : 'U';
  };

  const canViewPost = () => {
    if (!post) return false;
    
    // Если пост активен - все видят
    if (post.status === 'active') return true;
    
    // Если пост скрыт (inactive)
    if (post.status === 'inactive') {
      // Админы видят все посты
      if (user?.role === 'admin') return true;
      
      // Автор поста видит свои скрытые посты
      if (user?.id === post.author_id) return true;
      
      return false;
    }
    
    return true;
  };

  const handleLikePost = async () => {
    if (!user) return;
    
    try {
      setLiking(true);
      
      if (userLiked) {
        await likesService.removePostLike(postId);
        setLikesCount(prev => prev - 1);
        setUserLiked(false);
      } else {
        await likesService.likePost(postId, 'like');
        setLikesCount(prev => prev + 1);
        setUserLiked(true);
      }
    } catch (error) {
      console.error('Failed to like post:', error);
    } finally {
      setLiking(false);
    }
  };

  const checkIfLiked = async () => {
    if (!user || !post) return;
    
    try {
      const response = await likesService.getPostLikes(postId);
      // Проверяем лайкнул ли текущий пользователь этот пост
      const userLike = response.data.find(like => like.user_id === user.id);
      setUserLiked(!!userLike);
      setLikesCount(response.data.length);
    } catch (err) {
      console.error('Failed to check like status:', err);
    }
  };

  useEffect(() => {
    if (post && user) {
      checkIfLiked();
    }
  }, [post, user]);

  // Обработчик изменения сортировки комментариев
  const handleCommentsSortChange = (newSort) => {
    setCommentsSort(newSort);
  };

  const fetchComments = async () => {
    try {
      setCommentsLoading(true);
      const response = await commentsService.getCommentsByPost(postId, { sort: commentsSort });
      setComments(response.data);
    } catch (err) {
      console.error('Failed to fetch comments:', err);
    } finally {
      setCommentsLoading(false);
    }
  };

  // Функция для управления раскрытием комментариев
  const handleToggleReplies = (commentId) => {
    setExpandedComments(prev => {
      const newSet = new Set(prev);
      if (newSet.has(commentId)) {
        newSet.delete(commentId);
      } else {
        newSet.add(commentId);
      }
      return newSet;
    });
  };

  const handleReplyAdded = async () => {
    await fetchComments();
  };

  // Обработчик добавления комментария
  const handleAddComment = async (e) => {
    e.preventDefault();
    
    if (!newComment.trim()) {
      setCommentError('Comment cannot be empty');
      return;
    }

    try {
      setSubmittingComment(true);
      setCommentError(null);

      await commentsService.createComment(postId, {
        content: newComment
      });

      // Очищаем форму
      setNewComment('');
      setShowCommentForm(false);
      
      // Перезагружаем комментарии
      await fetchComments();

    } catch (err) {
      console.error('Failed to create comment:', err);
      setCommentError(err.response?.data?.message || 'Failed to add comment');
    } finally {
      setSubmittingComment(false);
    }
  };

  // Обработчик отмены добавления комментария
  const handleCancelComment = () => {
    setNewComment('');
    setShowCommentForm(false);
    setCommentError(null);
  };

  // Обработчик открытия формы комментария
  const handleOpenCommentForm = () => {
    setShowCommentForm(true);
    setCommentError(null);
  };

  if (loading) {
    return (
      <div className="post-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading post...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="post-page">
        <div className="error-container">
          <h2>Error loading post</h2>
          <p>{error}</p>
          <button onClick={() => navigate('/')} className="back-button">
            ← Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="post-page">
        <div className="not-found-container">
          <h2>Post not found</h2>
          <p>The post you're looking for doesn't exist or has been removed.</p>
          <button onClick={() => navigate('/')} className="back-button">
            ← Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (!canViewPost()) {
    return (
      <div className="post-page">
        <div className="restricted-container">
          <h2>Post is hidden</h2>
          <p>This post is not available for public viewing.</p>
          <button onClick={() => navigate('/')} className="back-button">
            ← Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="post-page">
      {/* Navigation */}
      <div className="post-navigation">
        <button onClick={() => navigate(-1)} className="back-button">
          ← Back
        </button>
        
        {/* Кнопка репорта */}
        {user && user.id !== post.author_id && (
          <button 
            onClick={handleReportPost}
            disabled={reporting}
            className="report-button"
          >
            {reporting ? '⏳' : '❗'} Report Post
          </button>
        )}
        
        {/* Edit button for author or admin */}
        {(user?.id === post.author_id || user?.role === 'admin') && (
          <button 
            onClick={() => navigate(`/posts/${postId}/edit`)} 
            className="edit-button"
          >
            Edit Post
          </button>
        )}
      </div>

      {/* Post Header */}
      <article className="post-full">
        {/* Status badges for admin */}
        {user?.role === 'admin' && (
          <div className="post-status-badges">
            {post.status === 'inactive' && (
              <span className="status-badge inactive">Hidden</span>
            )}
            {post.locked && (
              <span className="status-badge locked">Comments Locked</span>
            )}
          </div>
        )}

        {/* Post Title */}
        <header className="post-header">
          <h1 className="post-title">{post.title}</h1>
          
          {/* Author and Date */}
          <div className="post-meta">
            <div className="author-info">
              <div className="author-avatar-large">
                {getAuthorInitial(post.author)}
              </div>
              <div className="author-details">
                <span className="author-name">{post.author}</span>
                <span className="post-date">
                  Posted on {formatDate(post.created_at)}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Categories */}
        {post.categories && post.categories.length > 0 && (
          <div className="post-categories">
            <h3>Categories:</h3>
            <div className="categories-list">
              {post.categories.map(category => (
                <span key={category.id} className="category-tag">
                  {category.title}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Post Content */}
        <div className="post-content">
          <div className="content-body">
            {post.content}
          </div>
        </div>

        {/* Post Stats */}
        <footer className="post-footer">
          <div className="post-stats">
            <div className="stat">
              <button 
                onClick={handleLikePost}
                disabled={liking || !user}
                className={`like-stat-btn ${userLiked ? 'liked' : ''}`}
              >
                <span className="stat-icon">👍</span>
                <span className="stat-label">Likes:</span>
                <span className="stat-count">{likesCount}</span>
              </button>
            </div>
            <div className="stat">
              <span className="stat-icon">💬</span>
              <span className="stat-label">Comments:</span>
              <span className="stat-count">{comments.length || 0}</span>
            </div>
          </div>
          
          {/* Кнопки шеринга */}
          <div className="share-section">
            <span className="share-label">Share:</span>
            <div className="share-buttons">
              <button 
                onClick={() => shareOnFacebook(post.id, post.title, post.author)}
                className="share-btn facebook-share"
                title="Share on Facebook"
              >
                📘
              </button>
              <button 
                onClick={() => shareOnTwitter(post.id, post.title, post.author)}
                className="share-btn twitter-share"
                title="Share on Twitter"
              >
                🐦
              </button>
            </div>
          </div>
        </footer>
      </article>

      {/* Comments Section */}
      <section className="comments-section">
        <div className="comments-header">
          <div className="comments-title-section">
            <h2>Comments ({comments.length})</h2>
            {/* Селектор сортировки */}
            <div className="comments-sort">
              <label htmlFor="comments-sort">Sort by:</label>
              <select 
                id="comments-sort"
                value={commentsSort} 
                onChange={(e) => handleCommentsSortChange(e.target.value)}
                className="sort-select"
              >
                <option value="likes_asc">Least Liked</option>
                <option value="likes_desc">Most Liked</option>
                <option value="date_asc">Oldest First</option>
                <option value="date_desc">Newest First</option>
              </select>
            </div>
          </div>
          
          {user && !showCommentForm && (
            <button 
              onClick={handleOpenCommentForm}
              className="add-comment-btn"
            >
              Add Comment
            </button>
          )}
        </div>

        {/* Форма добавления комментария */}
        {user && showCommentForm && (
          <div className="comment-form-container">
            <form onSubmit={handleAddComment} className="comment-form">
              <div className="form-header">
                <h3>Add a Comment</h3>
                <button 
                  type="button" 
                  onClick={handleCancelComment}
                  className="cancel-comment-btn"
                >
                  ✕
                </button>
              </div>
              
              <div className="form-group">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Write your comment here..."
                  className="comment-textarea"
                  rows="4"
                  disabled={submittingComment}
                />
              </div>

              {commentError && (
                <div className="comment-error">
                  {commentError}
                </div>
              )}

              <div className="form-actions">
                <button 
                  type="button" 
                  onClick={handleCancelComment}
                  className="cancel-btn"
                  disabled={submittingComment}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="submit-comment-btn"
                  disabled={submittingComment || !newComment.trim()}
                >
                  {submittingComment ? 'Posting...' : 'Post Comment'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Индикатор загрузки комментариев */}
        {commentsLoading && (
          <div className="comments-loading">
            <div className="loading-spinner small"></div>
            <p>Loading comments...</p>
          </div>
        )}

        {/* Список комментариев */}
        {!commentsLoading && comments && comments.length > 0 ? (
          <div className="comments-list">
            {comments.map(comment => (
              <Comment
                key={comment.id}
                comment={comment}
                postId={postId}
                onReplyAdded={handleReplyAdded}
                isExpanded={expandedComments.has(comment.id)}
                onToggleReplies={() => handleToggleReplies(comment.id)}
              />
            ))}
          </div>
        ) : (
          !commentsLoading && (
            <div className="no-comments">
              <p>No comments yet. Be the first to comment!</p>
            </div>
          )
        )}

        {!user && (
          <div className="login-prompt">
            <p>
              <Link to="/login">Log in</Link> to leave a comment
            </p>
          </div>
        )}
      </section>
    </div>
  );
};

export default PostPage;