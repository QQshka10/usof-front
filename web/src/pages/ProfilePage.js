// ProfilePage.js
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { usersService } from '../services/usersService';
import UserPosts from '../components/UserPosts';
import UserComments from '../components/UserComments';
import UserFavorites from '../components/UserFavorites';
import './ProfilePage.css';


const ProfilePage = () => {
  // State management
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('posts');
  
  // Hooks
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useSelector((state) => state.auth);
  console.log('Current user in Redux:', currentUser);
  console.log('User from API:', user);
  // Constants
  const isOwnProfile = !userId || userId === currentUser?.id;
  const profileId = userId || currentUser?.id;


  useEffect(() => {
  console.log('Profile data changed:', user);
  }, [user]);

  // Effects
  useEffect(() => {
    fetchUserProfile();
  }, [profileId]);

  // API Functions
  const fetchUserProfile = async () => {
    if (!profileId) {
      setError('User not found');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await usersService.getUser(profileId);
      setUser(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  // Event Handlers
  const handleEditProfile = () => {
    navigate('/profile/edit');
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  // Render Functions
  const renderUserInfo = () => {
    if (!user) return null;
    console.log("///////////////////////////////////////////////////")
    console.log(`uploads/avatar_${user.id}`)
    console.log(`${user.login} - user login`)
    console.log(`${user.id} - user id`)
    console.log("///////////////////////////////////////////////////")
    return (
      <div className="user-info">
        <div className="avatar-section">
          <div className="user-avatar">
            <img 
              src={`/uploads/avatar_${user.id}.jpg`} 
              alt={user.login}
              onError={(e) => {
                // Если фото не загрузилось - показываем дефолтный аватар
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
            <div className="default-avatar" style={{display: 'none'}}>
              {/* {getAuthorInitial(user.login)} */}
            </div>
          </div>
        </div>
        
        <div className="user-details">
          <h1 className="user-name">{user.full_name || user.login}</h1>
          <p className="user-login">@{user.login}</p>
          
          <div className="user-stats">
            <div className="stat">
              <span className="stat-number">{user.rating || 0}</span>
              <span className="stat-label">Rating</span>
            </div>
            <div className="stat">
              <span className="stat-number">{user.posts_count || 0}</span>
              <span className="stat-label">Posts</span>
            </div>
            <div className="stat">
              <span className="stat-number">{user.comments_count || 0}</span>
              <span className="stat-label">Comments</span>
            </div>
          </div>

          {user.email && (
            <p className="user-email">
              <span className="label">Email:</span> {user.email}
            </p>
          )}

          <p className="member-since">
            <span className="label">Member since:</span> {formatDate(user.created_at)}
          </p>

          {isOwnProfile && (
            <button 
              onClick={handleEditProfile}
              className="edit-profile-btn"
            >
              Edit Profile
            </button>
          )}
        </div>
      </div>
    );
  };

  const renderTabs = () => {
    return (
      <div className="profile-tabs">
        <button 
          className={`tab ${activeTab === 'posts' ? 'active' : ''}`}
          onClick={() => handleTabChange('posts')}
        >
          Posts
        </button>
        <button 
          className={`tab ${activeTab === 'comments' ? 'active' : ''}`}
          onClick={() => handleTabChange('comments')}
        >
          Comments
        </button>
        <button 
          className={`tab ${activeTab === 'likes' ? 'active' : ''}`}
          onClick={() => handleTabChange('likes')}
        >
          Likes
        </button>
      </div>
    );
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'posts':
        return <UserPosts userId={profileId} />;
      case 'comments':
        return <UserComments userId={profileId} />;
      case 'likes':
        return <UserFavorites userId={profileId} />; 
      default:
        return <UserPosts userId={profileId} />;
    }
  };

  // Utility Functions
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Main Render
  if (loading) {
    return (
      <div className="profile-page loading">
        <div className="loading-spinner"></div>
        <p>Loading profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile-page error">
        <h2>Error</h2>
        <p>{error}</p>
        <button onClick={() => navigate('/')}>Go Home</button>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-container">
        {renderUserInfo()}
        {renderTabs()}
        <div className="tab-content">
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
};

const UserLikes = ({ userId }) => (
  <div className="user-likes">
    <h3>User Likes</h3>
    <p>Liked posts will be displayed here...</p>
  </div>
);

export default ProfilePage;