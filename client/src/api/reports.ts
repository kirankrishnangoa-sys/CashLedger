import api from './api';
import { Report } from '@/types/expense';

// Description: Get financial reports and analytics
// Endpoint: GET /api/reports
// Request: { dateFrom?: string, dateTo?: string }
// Response: { report: Report }
export const getReports = async (filters?: { dateFrom?: string; dateTo?: string }) => {
  // Mocking the response
  return new Promise<{ report: Report }>((resolve) => {
    setTimeout(() => {
      resolve({
        report: {
          totalIncome: 75000,
          totalExpenses: 28500,
          netCashFlow: 46500,
          categoryBreakdown: [
            { category: 'Groceries', amount: 8500, percentage: 29.8 },
            { category: 'Transportation', amount: 6200, percentage: 21.8 },
            { category: 'Food & Dining', amount: 4800, percentage: 16.8 },
            { category: 'Entertainment', amount: 3200, percentage: 11.2 },
            { category: 'Shopping', amount: 2800, percentage: 9.8 },
            { category: 'Utilities', amount: 2000, percentage: 7.0 },
            { category: 'Healthcare', amount: 1000, percentage: 3.5 }
          ],
          monthlyTrends: [
            { month: 'Oct', income: 65000, expenses: 22000 },
            { month: 'Nov', income: 70000, expenses: 25000 },
            { month: 'Dec', income: 75000, expenses: 28500 },
            { month: 'Jan', income: 75000, expenses: 26000 }
          ]
        }
      });
    }, 800);
  });
  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.get('/api/reports', { params: filters });
  // } catch (error) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};