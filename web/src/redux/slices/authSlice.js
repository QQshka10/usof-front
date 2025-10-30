// web/src/redux/slices/authSlice.js
import { createSlice } from '@reduxjs/toolkit';


const validateToken = (token) => {
  if (!token) return { isValid: false, decoded: null };
  
  try {
    const decoded = JSON.parse(atob(token.split('.')[1]));
    // Проверяем срок действия токена
    if (decoded.exp * 1000 < Date.now()) {
      localStorage.removeItem('token');
      return { isValid: false, decoded: null };
    }
    return { isValid: true, decoded };
  } catch (error) {
    localStorage.removeItem('token');
    return { isValid: false, decoded: null };
  }
};

const token = localStorage.getItem('token');
const tokenValidation = validateToken(token);

const initialState = {
  user: tokenValidation.isValid ? {
    id: tokenValidation.decoded.id,
    email: tokenValidation.decoded.email,
    role: tokenValidation.decoded.role,
    login: tokenValidation.decoded.email?.split('@')[0] || 'user'
  } : null,
  token: tokenValidation.isValid ? token : null,
  isAuthenticated: tokenValidation.isValid,
  loading: false,
  error: null,
};


const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    registerStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    registerSuccess: (state, action) => {
      state.loading = false;
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.token = action.payload.token;
      localStorage.setItem('token', action.payload.token);
    },
    registerFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
    },
    loginStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    loginSuccess: (state, action) => {
      state.loading = false;
      state.isAuthenticated = true;
      state.user = action.payload.user; // Убедись что user устанавливается
      state.token = action.payload.token;
      localStorage.setItem('token', action.payload.token);
    },
    loginFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
      localStorage.removeItem('token');
    },
    setUser: (state, action) => {
      state.user = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      localStorage.removeItem('token');
    },
    updateUser: (state, action) => {
      state.user = { ...state.user, ...action.payload };
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  registerStart,
  registerSuccess,
  registerFailure,
  loginStart,
  loginSuccess,
  loginFailure,
  setUser,
  logout,
  updateUser,
  clearError,
} = authSlice.actions;
export default authSlice.reducer;