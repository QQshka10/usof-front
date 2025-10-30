import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { likesService } from '../services/likesService';
import { commentsService } from '../services/commentsService';
import { reportsService } from '../services/reportsService';
import './Comment.css';

const Comment = ({ comment, postId, onReplyAdded, parentComment = null }) => {
  const { user } = useSelector((state) => state.auth);
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);
  const [replyError, setReplyError] = useState(null);
  const [likesCount, setLikesCount] = useState(comment.likes_count || 0);
  const [userLiked, setUserLiked] = useState(false);
  const [liking, setLiking] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const [submittingEdit, setSubmittingEdit] = useState(false);
  const [showReplies, setShowReplies] = useState(false);
  const [reporting, setReporting] = useState(false);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return 'только что';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} мин. назад`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} ч. назад`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)} дн. назад`;
    
    return date.toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getAuthorInitial = (authorName) => {
    return authorName ? authorName.charAt(0).toUpperCase() : 'U';
  };

  // Обработчик лайка комментария
  const handleLikeComment = async () => {
    if (!user) return;
    
    try {
      setLiking(true);
      
      if (userLiked) {
        await likesService.removeCommentLike(comment.id);
        setLikesCount(prev => prev - 1);
        setUserLiked(false);
      } else {
        await likesService.likeComment(comment.id, 'like');
        setLikesCount(prev => prev + 1);
        setUserLiked(true);
      }
    } catch (error) {
      console.error('Failed to like comment:', error);
    } finally {
      setLiking(false);
    }
  };

  // Обработчик репорта комментария
  const handleReportComment = async () => {
    if (!user) return;
    
    const reason = prompt('Please describe the issue with this comment:');
    if (!reason || !reason.trim()) return;

    try {
      setReporting(true);
      await reportsService.createReport({
        target_type: 'comment',
        target_id: comment.id,
        reason: reason.trim()
      });
      alert('Thank you for reporting. We will review this comment.');
    } catch (error) {
      console.error('Failed to report comment:', error);
      alert('Failed to submit report. Please try again.');
    } finally {
      setReporting(false);
    }
  };

  // Обработчик ответа на комментарий
  const handleReplySubmit = async (e) => {
    e.preventDefault();
    
    if (!replyContent.trim()) {
      setReplyError('Ответ не может быть пустым');
      return;
    }

    try {
      setSubmittingReply(true);
      setReplyError(null);

      // Автоматически добавляем упоминание для ответов на вложенные комментарии
      let finalContent = replyContent;
      if (parentComment) {
        finalContent = `@${comment.userLogin} ${replyContent}`;
      }

      await commentsService.createComment(postId, {
        content: finalContent,
        parent_id: parentComment ? parentComment.id : comment.id
      });

      setReplyContent('');
      setShowReplyForm(false);
      setShowReplies(true);
      
      if (onReplyAdded) {
        onReplyAdded();
      }

    } catch (err) {
      console.error('Failed to create reply:', err);
      setReplyError(err.response?.data?.message || 'Ошибка при добавлении ответа');
    } finally {
      setSubmittingReply(false);
    }
  };

  // Обработчик редактирования комментария
  const handleEditComment = async () => {
    if (!editContent.trim()) return;
    
    try {
      setSubmittingEdit(true);
      
      await commentsService.updateComment(comment.id, {
        content: editContent
      });
      
      setEditing(false);
      if (onReplyAdded) {
        onReplyAdded();
      }
      
    } catch (err) {
      console.error('Failed to edit comment:', err);
    } finally {
      setSubmittingEdit(false);
    }
  };

  const handleCancelReply = () => {
    setReplyContent('');
    setShowReplyForm(false);
    setReplyError(null);
  };

  const handleCancelEdit = () => {
    setEditContent(comment.content);
    setEditing(false);
  };

  const toggleReplies = () => {
    setShowReplies(!showReplies);
  };

  // Проверяем можно ли редактировать комментарий
  const canEditComment = () => {
    if (!user) return false;
    if (user.role === 'admin') return true;
    if (user.id !== comment.userId) return false;
    
    const createdAt = new Date(comment.created_at);
    const now = new Date();
    const tenMinutes = 10 * 60 * 1000;
    
    return now - createdAt <= tenMinutes;
  };

  // Считаем количество ответов
  const repliesCount = comment.replies ? comment.replies.length : 0;

  return (
    <div className={`comment ${parentComment ? 'comment-reply' : ''}`}>
      {/* Аватарка */}
      <div className="comment-avatar">
        {getAuthorInitial(comment.userLogin)}
      </div>

      {/* Основной контент */}
      <div className="comment-content">
        {/* Если это ответ, показываем на чей комментарий */}
        {parentComment && (
          <div className="reply-to-notice">
            <span className="reply-to-text">
              Ответ на: <strong>{parentComment.userLogin}</strong>
            </span>
          </div>
        )}

        {/* Заголовок с именем и датой */}
        <div className="comment-header">
          <span className="comment-author-name">{comment.userLogin}</span>
          <span className="comment-date">
            {formatDate(comment.created_at)}
          </span>
          
          {/* Статус комментария (для админов) */}
          {user?.role === 'admin' && comment.status === 'inactive' && (
            <span className="comment-status-badge">Скрыт</span>
          )}
        </div>

        {/* Текст комментария */}
        <div className="comment-text">
          {editing ? (
            <div className="edit-form">
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="edit-textarea"
                rows="3"
                disabled={submittingEdit}
                placeholder="Редактировать комментарий..."
              />
              <div className="edit-actions">
                <button 
                  onClick={handleCancelEdit}
                  className="cancel-edit-btn"
                  disabled={submittingEdit}
                >
                  Отмена
                </button>
                <button 
                  onClick={handleEditComment}
                  className="save-edit-btn"
                  disabled={submittingEdit || !editContent.trim()}
                >
                  {submittingEdit ? 'Сохранение...' : 'Сохранить'}
                </button>
              </div>
            </div>
          ) : (
            <p>{comment.content}</p>
          )}
        </div>

        {/* Действия */}
        <div className="comment-actions">
          <button 
            onClick={handleLikeComment}
            disabled={liking || !user}
            className={`like-btn ${userLiked ? 'liked' : ''}`}
          >
            {liking ? (
              <div className="loading-spinner" style={{ width: '16px', height: '16px' }}></div>
            ) : (
              '👍'
            )}
            {likesCount > 0 && likesCount}
          </button>
          
          {/* Кнопка "Ответить" показывается для ВСЕХ комментариев */}
          {user && (
            <button 
              onClick={() => setShowReplyForm(!showReplyForm)}
              className="reply-btn"
            >
              💬 Ответить
            </button>
          )}
          
          {/* Кнопка репорта */}
          {user && user.id !== comment.userId && (
            <button 
              onClick={handleReportComment}
              disabled={reporting}
              className="report-btn"
              title="Report this comment"
            >
              {reporting ? '⏳' : '❗'} Report
            </button>
          )}
          
          {canEditComment() && !editing && (
            <button 
              onClick={() => setEditing(true)}
              className="edit-comment-btn"
            >
              ✏️ Редактировать
            </button>
          )}
        </div>

        {/* Форма ответа */}
        {showReplyForm && (
          <div className="reply-form">
            <div className="replying-to-notice">
              <span className="replying-to-text">
                Ответ на: <strong>{comment.userLogin}</strong>
                {parentComment && ` (в ответ на ${parentComment.userLogin})`}
              </span>
            </div>
            <form onSubmit={handleReplySubmit}>
              <textarea
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                placeholder={
                  parentComment 
                    ? `Ответ для @${comment.userLogin}...` 
                    : "Напишите ответ..."
                }
                className="reply-textarea"
                rows="3"
                disabled={submittingReply}
              />
              
              {replyError && (
                <div className="reply-error">
                  {replyError}
                </div>
              )}

              <div className="reply-actions">
                <button 
                  type="button" 
                  onClick={handleCancelReply}
                  className="cancel-reply-btn"
                  disabled={submittingReply}
                >
                  Отмена
                </button>
                <button 
                  type="submit" 
                  className="submit-reply-btn"
                  disabled={submittingReply || !replyContent.trim()}
                >
                  {submittingReply ? 'Отправка...' : 'Ответить'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Кнопка показа/скрытия ответов - ТОЛЬКО для корневых комментариев с ответами */}
        {!parentComment && repliesCount > 0 && (
          <button onClick={toggleReplies} className="show-replies-btn">
            <span className="replies-icon">
              {showReplies ? '▼' : '▶'}
            </span>
            <span className="replies-text">
              {showReplies ? 'Скрыть ответы' : `Посмотреть ответы (${repliesCount})`}
            </span>
          </button>
        )}

        {/* Вложенные комментарии (ответы) - ТОЛЬКО для корневых когда показаны */}
        {!parentComment && showReplies && comment.replies && comment.replies.length > 0 && (
          <div className="replies-thread">
            <div className="replies-line"></div>
            <div className="replies-list">
              {comment.replies.map(reply => (
                <Comment
                  key={reply.id}
                  comment={reply}
                  postId={postId}
                  parentComment={comment} // Передаем текущий комментарий как родительский
                  onReplyAdded={onReplyAdded}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Comment;