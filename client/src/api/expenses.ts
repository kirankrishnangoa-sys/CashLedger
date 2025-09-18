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
  try {
    const response = await api.get('/api/expenses', { params: filters });
    return response.data;
  } catch (error: any) {
    console.error(error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Create a new expense entry
// Endpoint: POST /api/expenses
// Request: { amount: number, category: string, paymentMethod: string, date: string, description: string, counterparty?: string, type: 'income' | 'expense' }
// Response: { expense: Expense, success: boolean, message: string }
export const createExpense = async (data: Omit<Expense, '_id' | 'createdAt' | 'updatedAt'>) => {
  try {
    const response = await api.post('/api/expenses', data);
    return response.data;
  } catch (error: any) {
    console.error(error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Update an existing expense
// Endpoint: PUT /api/expenses/:id
// Request: { amount?: number, category?: string, paymentMethod?: string, date?: string, description?: string, counterparty?: string }
// Response: { expense: Expense, success: boolean, message: string }
export const updateExpense = async (id: string, data: Partial<Expense>) => {
  try {
    const response = await api.put(`/api/expenses/${id}`, data);
    return response.data;
  } catch (error: any) {
    console.error(error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Delete an expense
// Endpoint: DELETE /api/expenses/:id
// Request: {}
// Response: { success: boolean, message: string }
export const deleteExpense = async (id: string) => {
  try {
    const response = await api.delete(`/api/expenses/${id}`);
    return response.data;
  } catch (error: any) {
    console.error(error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get expense statistics
// Endpoint: GET /api/expenses/stats/summary
// Request: { dateFrom?: string, dateTo?: string }
// Response: { stats: { totalIncome: number, totalExpenses: number, netCashFlow: number, incomeCount: number, expenseCount: number } }
export const getExpenseStats = async (filters?: {
  dateFrom?: string;
  dateTo?: string;
}) => {
  try {
    const response = await api.get('/api/expenses/stats/summary', { params: filters });
    return response.data;
  } catch (error: any) {
    console.error(error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};