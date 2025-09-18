import api from './api';
import { Expense } from '@/types/expense';

// Description: Get all expenses with optional filters
// Endpoint: GET /api/expenses
// Request: { dateFrom?: string, dateTo?: string, category?: string, type?: 'income' | 'expense' }
// Response: { expenses: Expense[] }
export const getExpenses = async (filters?: {
  dateFrom?: string;
  dateTo?: string;
  category?: string;
  type?: 'income' | 'expense';
}) => {
  // Mocking the response
  return new Promise<{ expenses: Expense[] }>((resolve) => {
    setTimeout(() => {
      resolve({
        expenses: [
          {
            _id: '1',
            amount: 2500,
            category: 'Groceries',
            paymentMethod: 'card',
            date: '2024-01-15',
            description: 'Weekly grocery shopping',
            counterparty: 'Walmart',
            type: 'expense',
            createdAt: '2024-01-15T10:30:00Z',
            updatedAt: '2024-01-15T10:30:00Z'
          },
          {
            _id: '2',
            amount: 50000,
            category: 'Salary',
            paymentMethod: 'bank-transfer',
            date: '2024-01-01',
            description: 'Monthly salary',
            counterparty: 'ABC Company',
            type: 'income',
            createdAt: '2024-01-01T09:00:00Z',
            updatedAt: '2024-01-01T09:00:00Z'
          },
          {
            _id: '3',
            amount: 800,
            category: 'Transportation',
            paymentMethod: 'upi',
            date: '2024-01-14',
            description: 'Uber ride to office',
            counterparty: 'Uber',
            type: 'expense',
            createdAt: '2024-01-14T08:15:00Z',
            updatedAt: '2024-01-14T08:15:00Z'
          },
          {
            _id: '4',
            amount: 1200,
            category: 'Food & Dining',
            paymentMethod: 'card',
            date: '2024-01-13',
            description: 'Dinner with friends',
            counterparty: 'Restaurant XYZ',
            type: 'expense',
            createdAt: '2024-01-13T20:00:00Z',
            updatedAt: '2024-01-13T20:00:00Z'
          }
        ]
      });
    }, 500);
  });
  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.get('/api/expenses', { params: filters });
  // } catch (error) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};

// Description: Create a new expense entry
// Endpoint: POST /api/expenses
// Request: { amount: number, category: string, paymentMethod: string, date: string, description: string, counterparty?: string, type: 'income' | 'expense' }
// Response: { expense: Expense, success: boolean, message: string }
export const createExpense = async (data: Omit<Expense, '_id' | 'createdAt' | 'updatedAt'>) => {
  // Mocking the response
  return new Promise<{ expense: Expense; success: boolean; message: string }>((resolve) => {
    setTimeout(() => {
      resolve({
        expense: {
          ...data,
          _id: Date.now().toString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        success: true,
        message: 'Expense created successfully'
      });
    }, 500);
  });
  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.post('/api/expenses', data);
  // } catch (error) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};

// Description: Update an existing expense
// Endpoint: PUT /api/expenses/:id
// Request: { amount?: number, category?: string, paymentMethod?: string, date?: string, description?: string, counterparty?: string }
// Response: { expense: Expense, success: boolean, message: string }
export const updateExpense = async (id: string, data: Partial<Expense>) => {
  // Mocking the response
  return new Promise<{ expense: Expense; success: boolean; message: string }>((resolve) => {
    setTimeout(() => {
      resolve({
        expense: {
          _id: id,
          amount: data.amount || 0,
          category: data.category || '',
          paymentMethod: data.paymentMethod || 'cash',
          date: data.date || new Date().toISOString().split('T')[0],
          description: data.description || '',
          type: data.type || 'expense',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        success: true,
        message: 'Expense updated successfully'
      });
    }, 500);
  });
  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.put(`/api/expenses/${id}`, data);
  // } catch (error) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};

// Description: Delete an expense
// Endpoint: DELETE /api/expenses/:id
// Request: {}
// Response: { success: boolean, message: string }
export const deleteExpense = async (id: string) => {
  // Mocking the response
  return new Promise<{ success: boolean; message: string }>((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        message: 'Expense deleted successfully'
      });
    }, 500);
  });
  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.delete(`/api/expenses/${id}`);
  // } catch (error) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};