// src/components/Footer.js
import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Левая часть - лого и описание */}
        <div className="footer-section">
          <div className="footer-logo">
            <img 
              src="/uploads/logo.png" 
              alt="Profit-Club" 
              className="logo-image"
              onError={(e) => {
                // Fallback если лого не загрузилось
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'block';
              }}
            />
            <span className="logo-text" style={{display: 'none'}}>Profit-Club</span>
          </div>
          <p className="footer-description">
            Question and answer service for people interested in finanse
          </p>
        </div>

        {/* Центр - полезные ссылки */}
        <div className="footer-section">
          <h4 className="footer-title">Quick Access</h4>
          <div className="footer-links">
            <Link to="/" className="footer-link">Home</Link>
            <Link to="/categories" className="footer-link">Categories</Link>
            <Link to="/profile" className="footer-link">Profile</Link>
            <Link to="/new-post" className="footer-link">Create Post</Link>
          </div>
        </div>

        {/* Правая часть - контакты */}
        <div className="footer-section">
          <h4 className="footer-title">Contact</h4>
          <div className="contact-info">
            <p className="contact-item">support@profit-club.com</p>
            <p className="contact-item">Community Forum</p>
            <p className="contact-item">Help Center</p>
          </div>
        </div>
      </div>

      {/* Нижняя часть - копирайт */}
      <div className="footer-bottom">
        <div className="footer-bottom-container">
          <p className="copyright">
            &copy; {currentYear} Profit-Club. All rights reserved.
          </p>
          <div className="footer-bottom-links">
            <Link to="/privacy" className="footer-bottom-link">Privacy Policy</Link>
            <Link to="/terms" className="footer-bottom-link">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;