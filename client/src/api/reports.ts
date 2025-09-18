import api from './api';
import { Report, DashboardSummary } from '@/types/expense';

// Description: Get comprehensive financial reports and analytics
// Endpoint: GET /api/reports
// Request: { dateFrom?: string, dateTo?: string }
// Response: { report: Report, success: boolean }
export const getReports = async (filters?: { dateFrom?: string; dateTo?: string }) => {
  try {
    const response = await api.get('/api/reports', { params: filters });
    return response.data;
  } catch (error: any) {
    console.error('Error fetching reports:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get dashboard summary (today, week, month)
// Endpoint: GET /api/reports/dashboard
// Request: {}
// Response: { summary: DashboardSummary, success: boolean }
export const getDashboardSummary = async () => {
  try {
    const response = await api.get('/api/reports/dashboard');
    return response.data;
  } catch (error: any) {
    console.error('Error fetching dashboard summary:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get category breakdown analytics
// Endpoint: GET /api/reports/categories
// Request: { dateFrom?: string, dateTo?: string }
// Response: { categories: Array, success: boolean }
export const getCategoryBreakdown = async (filters?: { dateFrom?: string; dateTo?: string }) => {
  try {
    const response = await api.get('/api/reports/categories', { params: filters });
    return response.data;
  } catch (error: any) {
    console.error('Error fetching category breakdown:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get monthly trends analytics
// Endpoint: GET /api/reports/trends
// Request: { dateFrom?: string, dateTo?: string }
// Response: { trends: Array, success: boolean }
export const getMonthlyTrends = async (filters?: { dateFrom?: string; dateTo?: string }) => {
  try {
    const response = await api.get('/api/reports/trends', { params: filters });
    return response.data;
  } catch (error: any) {
    console.error('Error fetching monthly trends:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get payment method usage statistics
// Endpoint: GET /api/reports/payment-methods
// Request: { dateFrom?: string, dateTo?: string }
// Response: { paymentMethods: Array, success: boolean }
export const getPaymentMethodStats = async (filters?: { dateFrom?: string; dateTo?: string }) => {
  try {
    const response = await api.get('/api/reports/payment-methods', { params: filters });
    return response.data;
  } catch (error: any) {
    console.error('Error fetching payment method stats:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get account balances by type
// Endpoint: GET /api/reports/accounts
// Request: {}
// Response: { accounts: Array, success: boolean }
export const getAccountBalances = async () => {
  try {
    const response = await api.get('/api/reports/accounts');
    return response.data;
  } catch (error: any) {
    console.error('Error fetching account balances:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};