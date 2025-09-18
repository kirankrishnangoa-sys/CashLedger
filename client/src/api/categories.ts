import api from './api';
import { Category } from '@/types/expense';

// Description: Get all categories
// Endpoint: GET /api/categories
// Request: { type?: "income" | "expense" }
// Response: { categories: Category[] }
export const getCategories = async (type?: 'income' | 'expense') => {
  try {
    const params = type ? { type } : {};
    const response = await api.get('/api/categories', { params });
    return response.data;
  } catch (error) {
    console.error(error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get category by ID
// Endpoint: GET /api/categories/:id
// Request: {}
// Response: { category: Category }
export const getCategoryById = async (id: string) => {
  try {
    const response = await api.get(`/api/categories/${id}`);
    return response.data;
  } catch (error) {
    console.error(error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Create a new category
// Endpoint: POST /api/categories
// Request: { name: string, type: "income" | "expense", icon: string, color: string }
// Response: { category: Category }
export const createCategory = async (categoryData: {
  name: string;
  type: 'income' | 'expense';
  icon: string;
  color: string;
}) => {
  try {
    const response = await api.post('/api/categories', categoryData);
    return response.data;
  } catch (error) {
    console.error(error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Update an existing category
// Endpoint: PUT /api/categories/:id
// Request: { name?: string, icon?: string, color?: string }
// Response: { category: Category }
export const updateCategory = async (
  id: string,
  categoryData: {
    name?: string;
    icon?: string;
    color?: string;
  }
) => {
  try {
    const response = await api.put(`/api/categories/${id}`, categoryData);
    return response.data;
  } catch (error) {
    console.error(error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Delete a category
// Endpoint: DELETE /api/categories/:id
// Request: {}
// Response: { message: string, category: Category }
export const deleteCategory = async (id: string) => {
  try {
    const response = await api.delete(`/api/categories/${id}`);
    return response.data;
  } catch (error) {
    console.error(error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};