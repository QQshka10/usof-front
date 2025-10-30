// src/components/UserComments.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { postsService } from '../services/postsService';
import { commentsService } from '../services/commentsService';
import './UserComments.css';
import { likesService } from '../services/likesService';


const UserComments = ({ userId }) => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchUserComments();
  }, [userId]);

  const fetchUserComments = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await commentsService.getUserComments(userId);

      const commentsWithLikes = await Promise.all(
        response.data.map(async (comment) => {
          const likesResponse = await likesService.getCommentLikes(comment.id);
          return { 
            ...comment, 
            likes_count: likesResponse.data.length 
          };
        })
      );

      setComments(commentsWithLikes);
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load comments');
    } finally {
      setLoading(false);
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

  const getContentPreview = (content) => {
    if (!content) return 'No content...';
    return content.length > 150 ? content.substring(0, 150) + '...' : content;
  };

  // Функция для получения имени автора комментария
  const getCommentAuthor = (comment) => {
    return comment.user_login || comment.author || 'you';
  };

  if (loading) {
    return (
      <div className="user-comments-loading">
        <div className="loading-spinner"></div>
        <p>Loading comments...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="user-comments-error">
        <h3>Error loading comments</h3>
        <p>{error}</p>
        <button onClick={fetchUserComments} className="retry-btn">
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="user-comments">
      <div className="user-comments-header">
        <h3>Comments ({comments.length})</h3>
        <p>All comments made by this user</p>
      </div>

      {comments.length === 0 ? (
        <div className="no-comments">
          <div className="no-comments-icon">💬</div>
          <h4>No comments found</h4>
          <p>This user hasn't posted any comments yet.</p>
        </div>
      ) : (
        <div className="comments-list">
          {comments.map(comment => (
            <div key={`${comment.post_id}-${comment.id}`} className="user-comment-item">
              {/* Информация о посте */}
              <div className="comment-post-info">
                <Link to={`/posts/${comment.post_id}`} className="post-link">
                  <span className="post-title">
                    {comment.post_title || `Post #${comment.post_id}`}
                  </span>
                </Link>
                <span className="comment-date">
                  {formatDate(comment.created_at)}
                </span>
              </div>

              {/* Текст комментария */}
              <div className="comment-content">
                <p>{getContentPreview(comment.content)}</p>
              </div>

              {/* Автор комментария (для проверки) */}
              <div className="comment-author">
                <span className="author-label">By:</span>
                <span className="author-name">{getCommentAuthor(comment)}</span>
              </div>

              {/* Статистика комментария */}
              <div className="comment-stats">
                <span className="stat">
                  <span className="stat-icon">👍</span>
                  {comment.likes_count || 0}
                  {console.dir(comment)}
                </span>
                
                {/* Статус комментария */}
                {comment.status === 'inactive' && (
                  <span className="comment-status inactive">Hidden</span>
                )}
              </div>

              {/* Ссылка на пост */}
              <div className="comment-actions">
                <Link 
                  to={`/posts/${comment.post_id}`}
                  className="view-context-btn"
                >
                  View in Post
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserComments;