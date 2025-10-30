// web/src/redux/thunks/authThunks.js
import { authService } from '../../services/authService';
import { 
  registerStart, 
  registerSuccess, 
  registerFailure,
  loginStart,
  loginSuccess, 
  loginFailure,
  setUser
} from '../slices/authSlice';

export const registerUser = (userData) => async (dispatch) => {
  try {
    dispatch(registerStart());
    
    let response;
    if (userData.avatar) {
      const formData = new FormData();
      formData.append('login', userData.login);
      formData.append('email', userData.email);
      formData.append('password', userData.password);
      formData.append('avatar', userData.avatar);
      
      response = await authService.register(formData);
    } else {
      response = await authService.register(userData);
    }
    
    dispatch(registerSuccess(response.data));
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Registration failed';
    dispatch(registerFailure(errorMessage));
    throw error;
  }
};
export const loginUser = (credentials) => async (dispatch) => {
  try {
    dispatch(loginStart());
    
    const response = await authService.login(credentials);
    console.log('Login response:', response.data);
    
    // Декодируем токен чтобы получить данные пользователя
    const token = response.data.token;
    const decodedToken = JSON.parse(atob(token.split('.')[1]));
    console.log('Decoded token:', decodedToken);
    
    // Создаем объект пользователя
    const userData = {
      id: decodedToken.id,
      email: decodedToken.email,
      role: decodedToken.role,
      login: decodedToken.email.split('@')[0] // Используем часть email как логин
    };
    
    // Диспатчим успешный логин с пользователем
    dispatch(loginSuccess({
      token: token,
      user: userData
    }));
    
    console.log('User data dispatched:', userData);
    
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Login failed';
    dispatch(loginFailure(errorMessage));
    throw error;
  }
};

// УДАЛЯЕМ недостижимый код (чтобы убрать warning)
// export const fetchUserProfile = () => async (dispatch) => {
//   try {
//     return null;
//   } catch (error) {
//     console.error('Failed to fetch user profile:', error);
//     return null;
//   }
// };