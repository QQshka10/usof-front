// src/components/UserFavorites.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { favoritesService } from '../services/favoritesService';
import PostCard from './PostCard';
import './UserFavorites.css';

const UserFavorites = ({ userId }) => {
  const [favoritePosts, setFavoritePosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchUserFavorites();
  }, [userId]);

  const fetchUserFavorites = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await favoritesService.getUserFavorites(userId);
      setFavoritePosts(response.data);
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load favorites');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="user-favorites-loading">
        <div className="loading-spinner"></div>
        <p>Loading favorites...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="user-favorites-error">
        <h3>Error loading favorites</h3>
        <p>{error}</p>
        <button onClick={fetchUserFavorites} className="retry-btn">
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="user-favorites">
      <div className="user-favorites-header">
        <h3>Saved Posts ({favoritePosts.length})</h3>
        <p>Posts saved by this user</p>
      </div>

      {favoritePosts.length === 0 ? (
        <div className="no-favorites">
          <div className="no-favorites-icon">⭐</div>
          <h4>No saved posts</h4>
          <p>This user hasn't saved any posts yet.</p>
        </div>
      ) : (
        <div className="favorites-list">
          {favoritePosts.map(post => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
};

export default UserFavorites;