// web/src/pages/LoginPage.js
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { clearError } from '../redux/slices/authSlice';
import { loginUser } from '../redux/thunks/authThunks';
import './LoginPage.css';

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated, user, token } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Редирект если уже авторизован
  useEffect(() => {
    console.log('=== LOGIN PAGE DEBUG ===');
    console.log('isAuthenticated:', isAuthenticated);
    console.log('user:', user);
    console.log('token from Redux:', token);
    console.log('token from localStorage:', localStorage.getItem('token'));
    console.log('loading:', loading);
    console.log('error:', error);
    
    if (isAuthenticated) {
      console.log('Redirecting to home...');
      navigate('/');
    }
  }, [isAuthenticated, navigate, user, token, loading, error]);

  // Очистка ошибок при размонтировании
  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  const validateField = (name, value) => {
    const newErrors = { ...errors };

    switch (name) {
      case 'email':
        if (!value) {
          newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(value)) {
          newErrors.email = 'Email is invalid';
        } else {
          delete newErrors.email;
        }
        break;

      case 'password':
        if (!value) {
          newErrors.password = 'Password is required';
        } else {
          delete newErrors.password;
        }
        break;

      default:
        break;
    }

    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({ ...prev, [name]: value }));

    // Валидация при изменении
    if (touched[name]) {
      const newErrors = validateField(name, value);
      setErrors(newErrors);
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    
    const newErrors = validateField(name, value);
    setErrors(newErrors);
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.email) newErrors.email = 'Email is required';
    if (!formData.password) newErrors.password = 'Password is required';

    // Детальная валидация
    Object.keys(formData).forEach(key => {
      const fieldErrors = validateField(key, formData[key]);
      Object.assign(newErrors, fieldErrors);
    });

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log('=== LOGIN SUBMIT ===');
    console.log('Form data:', formData);
    
    // Помечаем все поля как touched для показа ошибок
    const allTouched = Object.keys(formData).reduce((acc, key) => {
      acc[key] = true;
      return acc;
    }, {});
    setTouched(allTouched);

    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      console.log('Form errors:', formErrors);
      setErrors(formErrors);
      return;
    }

    try {
      console.log('Dispatching login...');
      
      // 🔥 ИСПРАВЛЕНИЕ: Отправляем email как есть (бэкенд ожидает email)
      const loginData = {
        email: formData.email,  // Бэкенд ожидает именно email
        password: formData.password
      };
      
      console.log('Sending to backend:', loginData);
      
      const result = await dispatch(loginUser(loginData));
      console.log('Login dispatch result:', result);
      
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const isFormValid = Object.keys(errors).length === 0 && 
    formData.email && 
    formData.password;

  return (
    <div className="login-page">
      <div className="login-container">
        <h2>Welcome Back</h2>
        
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              required
              placeholder="Enter your email"
              className={errors.email ? 'error' : ''}
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="password">Password *</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              onBlur={handleBlur}
              required
              placeholder="Enter your password"
              className={errors.password ? 'error' : ''}
            />
            {errors.password && <span className="field-error">{errors.password}</span>}
          </div>

          <button 
            type="submit" 
            className={`login-btn ${loading ? 'loading' : ''}`}
            disabled={!isFormValid || loading}
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        {/* Кнопка для принудительного редиректа */}
        <div style={{marginTop: '1rem', textAlign: 'center'}}>
          <button 
            onClick={() => {
              console.log('Manual redirect to home');
              navigate('/');
            }}
            style={{
              background: '#28a745', 
              color: 'white', 
              border: 'none', 
              padding: '0.5rem 1rem', 
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Go to Home page
          </button>
        </div>

        <div className="register-link">
          Don't have an account? <Link to="/register">Sign up</Link>
        </div>

      </div>
    </div>
  );
};

export default LoginPage;