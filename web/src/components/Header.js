//Header.js

import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../redux/slices/authSlice';
import './Header.css';

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchTimeoutRef = useRef(null);

  const isActiveLink = (path) => {
    return location.pathname === path;
  };

  // Синхронизация с URL при загрузке
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const urlSearch = searchParams.get('search') || '';
    setSearchQuery(urlSearch);
  }, [location.search]);

  const handleLogout = () => {
    console.log('Logging out...');
    dispatch(logout());
    navigate('/');
    console.log('Logged out successfully');
  };

  // Debounce поиск
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);

    // Очищаем предыдущий таймер
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // Устанавливаем новый таймер для поиска через 500ms
    searchTimeoutRef.current = setTimeout(() => {
      if (value.trim()) {
        navigate(`/?search=${encodeURIComponent(value.trim())}&page=1`);
      } else {
        // Если поиск пустой, убираем параметр search
        const params = new URLSearchParams(location.search);
        params.delete('search');
        params.delete('page');
        navigate({ 
          pathname: '/', 
          search: params.toString() 
        });
      }
    }, 500);
  };

  // Мгновенный поиск при нажатии Enter
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    
    // Очищаем таймер debounce
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}&page=1`);
    } else {
      const params = new URLSearchParams(location.search);
      params.delete('search');
      params.delete('page');
      navigate({ 
        pathname: '/', 
        search: params.toString() 
      });
    }
  };

  const handleProfileClick = () => {
    if (user) {
      navigate('/profile');
    }
  };

  const handleMobileLinkClick = () => {
    setMobileMenuOpen(false);
  };

  // Очистка таймера при размонтировании
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  return (
    <header className="header">
      <div className="header-container">
        {/* Логотип и название сервиса */}
        <div className="header-left">
          <Link to="/" className="logo">
            USOF
          </Link>
        </div>

        {/* Поисковая строка */}
        <div className="header-center">
          <form onSubmit={handleSearchSubmit} className="search-form">
            <input
              type="text"
              placeholder="Search posts, content, authors..."
              value={searchQuery}
              onChange={handleSearchChange}
              className="search-input"
            />
            <button type="submit" className="search-button">
              🔍
            </button>
          </form>
        </div>

        {/* Блок пользователя */}
        <div className="header-right">
          {isAuthenticated && user ? (
            <div className="user-menu">
              <div className="user-info">
                <span className="user-role">{user?.role || 'User'}</span>
                <span className="user-login">{user?.login || 'User'}</span>
              </div>
              <div className="theme-toggle">
                <button 
                  onClick={() => {
                    const newTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
                    document.documentElement.setAttribute('data-theme', newTheme);
                    localStorage.setItem('theme', newTheme);
                  }}
                  className="theme-toggle-btn"
                  aria-label="Toggle theme"
                >
                  <span className="theme-icon">🌙</span>
                </button>
              </div>
              <div 
                onClick={handleProfileClick}
                className="avatar-button"
                style={{cursor: 'pointer'}}
              >
                <div className="user-avatar-orange">
                  {user.login?.charAt(0).toUpperCase()}
                </div>
              </div>
              <button onClick={handleLogout} className="logout-button">
                Logout
              </button>
            </div>
          ) : (
            <div className="auth-links">
              <Link to="/login" className="auth-link">Login</Link>
              <Link to="/register" className="auth-link register-link">Sign Up</Link>
            </div>
          )}
        </div>
      </div>

      {/* Menu Bar */}
      <nav className="menu-bar">
        <div className="menu-container">
          <Link to="/" className={`menu-link ${isActiveLink('/') ? 'active' : ''}`}>Home</Link>
          <Link to="/tutorials" className="menu-link">Tutorials</Link>
          
          {isAuthenticated && (
            <>
              <Link to="/profile" className="menu-link">Profile</Link>
              <Link to="/new-post" className="menu-link">New Post</Link>
            </>
          )}
          
          {isAuthenticated && user?.role === 'admin' && (
            <Link to="/admin" className="menu-link admin-link">Admin</Link>
          )}
        </div>
        
        {/* Мобильное меню */}
        <div className="mobile-menu">
          <button 
            className="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            ☰
          </button>
          
          {mobileMenuOpen && (
            <div className="mobile-menu-dropdown">
              <Link to="/" className="mobile-menu-link" onClick={handleMobileLinkClick}>Home</Link>
              <Link to="/tutorials" className="mobile-menu-link">Tutorials</Link>
              
              {isAuthenticated && (
                <>
                  <Link to="/profile" className="mobile-menu-link">Profile</Link>
                  <Link to="/new-post" className="mobile-menu-link">New Post</Link>
                </>
              )}
              
              {isAuthenticated && user?.role === 'admin' && (
                <Link to="/admin" className="mobile-menu-link admin-link">Admin</Link>
              )}
            </div>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Header;