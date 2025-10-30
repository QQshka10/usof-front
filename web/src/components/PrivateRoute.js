import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

const PrivateRoute = ({ children, requireAdmin = false }) => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && user?.role !== 'admin') {
    return (
      <div style={{ 
        padding: '2rem', 
        textAlign: 'center',
        background: 'var(--bg-primary)',
        color: 'var(--text-primary)',
        minHeight: '50vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <h2>Access Denied</h2>
        <p>Admin privileges required to access this page.</p>
      </div>
    );
  }

  return children;
};

export default PrivateRoute;