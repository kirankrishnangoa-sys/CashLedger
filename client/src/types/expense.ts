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
  transactions?: Expense[];
}

export interface Report {
  totalIncome: number;
  totalExpenses: number;
  netCashFlow: number;
  categoryBreakdown: Array<{
    category: string;
    amount: number;
    count: number;
    percentage: number;
  }>;
  monthlyTrends: Array<{
    month: string;
    year: number;
    income: number;
    expenses: number;
  }>;
  paymentMethodStats: Array<{
    paymentMethod: string;
    totalAmount: number;
    count: number;
    avgAmount: number;
    percentage: number;
  }>;
  accountBalances: Array<{
    type: string;
    totalBalance: number;
    accountCount: number;
    accounts: Array<{
      _id: string;
      name: string;
      code: string;
      balance: number;
      description?: string;
    }>;
  }>;
  dateRange: {
    from: string | null;
    to: string | null;
  };
  transactionCount: number;
}

export interface DashboardSummary {
  today: {
    income: number;
    expenses: number;
    netCashFlow: number;
    transactionCount: number;
  };
  thisWeek: {
    income: number;
    expenses: number;
    netCashFlow: number;
    transactionCount: number;
  };
  thisMonth: {
    income: number;
    expenses: number;
    netCashFlow: number;
    transactionCount: number;
  };
  generatedAt: string;
}