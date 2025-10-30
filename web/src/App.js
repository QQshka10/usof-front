//App.js

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './redux/store';
import { useEffect } from 'react';
import './App.css';

// Импортируем компоненты страниц (создадим позже)
import Header from './components/Header';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import PostPage from './pages/PostPage';
import TutorialsPage from './pages/TutorialsPage';
import NewPostPage from './pages/NewPostPage';
import EditProfilePage from './pages/EditProfilePage';
import EditPostPage from './pages/EditPostPage';
import PrivateRoute from './components/PrivateRoute';
import AdminPanel from './pages/AdminPanel';
import Footer from './components/Footer';


function App() {
  useEffect(() => {
    // Загружаем тему из localStorage
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
  }, []);
  
  return (
    <Provider store={store}>
      <Router>
        <div className="App">
          <Header />
          <main>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/profile/:userId" element={<ProfilePage />} />
              <Route path="/posts/:postId" element={<PostPage />} />
              <Route path="/tutorials" element={<TutorialsPage />} />
              
              {/* ЗАЩИЩЕННЫЕ МАРШРУТЫ */}
              <Route path="/new-post" element={
                <PrivateRoute>
                  <NewPostPage />
                </PrivateRoute>
              } />
              
              <Route path="/profile/edit" element={
                <PrivateRoute>
                  <EditProfilePage />
                </PrivateRoute>
              } />
              
              <Route path="/posts/:postId/edit" element={
                <PrivateRoute>
                  <EditPostPage />
                </PrivateRoute>
              } />
              
              {/* АДМИН МАРШРУТЫ */}
              <Route path="/admin" element={
                <PrivateRoute requireAdmin={true}>
                  <AdminPanel />
                </PrivateRoute>
              } />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </Provider>
  );
}

export default App;