import { categoriesService } from '../../services/categoriesService';
import {
  fetchCategoriesStart,
  fetchCategoriesSuccess,
  fetchCategoriesFailure,
} from '../slices/categoriesSlice';

export const fetchCategories = () => async (dispatch) => {
  try {
    dispatch(fetchCategoriesStart());
    
    const response = await categoriesService.getCategories();
    
    dispatch(fetchCategoriesSuccess(response.data));
    
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Failed to fetch categories';
    dispatch(fetchCategoriesFailure(errorMessage));
    throw error;
  }
};