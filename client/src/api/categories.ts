import api from './api';
import { Category } from '@/types/expense';

// Description: Get all categories
// Endpoint: GET /api/categories
// Request: {}
// Response: { categories: Category[] }
export const getCategories = async () => {
  // Mocking the response
  return new Promise<{ categories: Category[] }>((resolve) => {
    setTimeout(() => {
      resolve({
        categories: [
          { _id: '1', name: 'Groceries', type: 'expense', icon: '🛒', color: '#10B981' },
          { _id: '2', name: 'Transportation', type: 'expense', icon: '🚗', color: '#3B82F6' },
          { _id: '3', name: 'Food & Dining', type: 'expense', icon: '🍽️', color: '#F59E0B' },
          { _id: '4', name: 'Entertainment', type: 'expense', icon: '🎬', color: '#8B5CF6' },
          { _id: '5', name: 'Healthcare', type: 'expense', icon: '🏥', color: '#EF4444' },
          { _id: '6', name: 'Shopping', type: 'expense', icon: '🛍️', color: '#EC4899' },
          { _id: '7', name: 'Utilities', type: 'expense', icon: '⚡', color: '#6B7280' },
          { _id: '8', name: 'Salary', type: 'income', icon: '💰', color: '#059669' },
          { _id: '9', name: 'Freelance', type: 'income', icon: '💻', color: '#0D9488' },
          { _id: '10', name: 'Investment', type: 'income', icon: '📈', color: '#7C3AED' }
        ]
      });
    }, 300);
  });
  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.get('/api/categories');
  // } catch (error) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};