import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { usersService } from '../services/usersService';
import { updateUser } from '../redux/slices/authSlice';
import './EditProfilePage.css';

const EditProfilePage = () => {
  // State management
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    avatar: null
  });
  const [previewAvatar, setPreviewAvatar] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // Hooks
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user: currentUser } = useSelector((state) => state.auth);

  // Effects
  useEffect(() => {
    if (currentUser) {
      setFormData({
        full_name: currentUser.full_name || '',
        email: currentUser.email || '',
        avatar: null
      });
      setPreviewAvatar(currentUser.avatar || '');
    }
  }, [currentUser]);

  // Event Handlers
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        avatar: file
      }));
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewAvatar(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      setError(null);
        console.log('=== START PROFILE UPDATE ===');
      let response;

      // If avatar was changed, upload it first
      if (formData.avatar) {
        console.log('Uploading avatar...');
        const avatarFormData = new FormData();
        avatarFormData.append('avatar', formData.avatar);
        
        const avatarResponse = await usersService.uploadAvatar(avatarFormData);
        response = avatarResponse;
        console.log('Avatar response:', avatarResponse.data);
      }

      // Update other user data
      const updateData = {
        full_name: formData.full_name,
        email: formData.email
      };
      console.log('Sending update data:', updateData);
      const userResponse = await usersService.updateUser(currentUser.id, updateData);
      console.log('User update response:', userResponse.data);
      console.log('Dispatching to Redux...');
      // Update Redux store
      dispatch(updateUser(userResponse.data));
      console.log('=== END PROFILE UPDATE ===');
      setSuccess(true);
      setTimeout(() => {
        navigate('/profile');
      }, 2000);

    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/profile');
  };

  // Utility Functions
  const getAuthorInitial = (name) => {
    return name ? name.charAt(0).toUpperCase() : 'U';
  };

  // Render Functions
  const renderAvatarSection = () => (
    <div className="avatar-section">
      <div className="avatar-preview">
        {previewAvatar ? (
          <img src={previewAvatar} alt="Avatar preview" className="avatar-image" />
        ) : (
          <div className="default-avatar">
            {getAuthorInitial(formData.full_name || currentUser?.login)}
          </div>
        )}
      </div>
      
      <div className="avatar-upload">
        <label htmlFor="avatar-upload" className="upload-label">
          Change Avatar
        </label>
        <input
          id="avatar-upload"
          type="file"
          accept="image/*"
          onChange={handleAvatarChange}
          className="file-input"
        />
        <p className="upload-hint">JPG, PNG or GIF. Max 5MB.</p>
      </div>
    </div>
  );

  const renderForm = () => (
    <form onSubmit={handleSubmit} className="edit-form">
      <div className="form-group">
        <label htmlFor="full_name">Full Name</label>
        <input
          type="text"
          id="full_name"
          name="full_name"
          value={formData.full_name}
          onChange={handleChange}
          placeholder="Enter your full name"
          className="form-input"
        />
      </div>

      <div className="form-group">
        <label htmlFor="email">Email</label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="Enter your email"
          className="form-input"
        />
      </div>

      {renderAvatarSection()}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {success && (
        <div className="success-message">
          Profile updated successfully! Redirecting...
        </div>
      )}

      <div className="form-actions">
        <button
          type="button"
          onClick={handleCancel}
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
  );

  // Main Render
  if (!currentUser) {
    return (
      <div className="edit-profile-page error">
        <h2>Access Denied</h2>
        <p>Please log in to edit your profile.</p>
        <button onClick={() => navigate('/login')}>Log In</button>
      </div>
    );
  }

  return (
    <div className="edit-profile-page">
      <div className="edit-profile-container">
        <h1>Edit Profile</h1>
        {renderForm()}
      </div>
    </div>
  );
};

export default EditProfilePage;