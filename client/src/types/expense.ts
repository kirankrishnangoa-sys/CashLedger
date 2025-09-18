export interface Expense {
  _id: string;
  amount: number;
  category: string;
  paymentMethod: 'cash' | 'card' | 'upi' | 'bank-transfer';
  date: string;
  description: string;
  counterparty?: string;
  receiptImage?: string;
  type: 'income' | 'expense';
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  _id: string;
  name: string;
  type: 'income' | 'expense';
  icon: string;
  color: string;
}

export interface Account {
  _id: string;
  name: string;
  code: string;
  type: 'ASSET' | 'LIABILITY' | 'INCOME' | 'EXPENSE' | 'EQUITY';
  balance: number;
  parentAccount?: string;
  description?: string;
  isActive: boolean;
  isSystemAccount: boolean;
  createdAt: string;
  updatedAt: string;
  children?: Account[];
}

export interface Report {
  totalIncome: number;
  totalExpenses: number;
  netCashFlow: number;
  categoryBreakdown: Array<{
    category: string;
    amount: number;
    percentage: number;
  }>;
  monthlyTrends: Array<{
    month: string;
    income: number;
    expenses: number;
  }>;
}