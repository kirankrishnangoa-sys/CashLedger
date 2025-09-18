import api from './api';

// Description: Get all accounts for the authenticated user
// Endpoint: GET /api/accounts
// Request: {}
// Response: { accounts: Array<Account> }
export const getAccounts = async () => {
  try {
    const response = await api.get('/api/accounts');
    return response.data;
  } catch (error: any) {
    console.error(error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get account hierarchy for the authenticated user
// Endpoint: GET /api/accounts/hierarchy
// Request: {}
// Response: { hierarchy: Array<Account> }
export const getAccountHierarchy = async () => {
  try {
    const response = await api.get('/api/accounts/hierarchy');
    return response.data;
  } catch (error: any) {
    console.error(error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get account hierarchy with transaction details for the authenticated user
// Endpoint: GET /api/accounts/hierarchy/transactions
// Request: {}
// Response: { hierarchy: Array<Account & { transactions: Array<Expense> }> }
export const getAccountHierarchyWithTransactions = async () => {
  try {
    const response = await api.get('/api/accounts/hierarchy/transactions');
    return response.data;
  } catch (error: any) {
    console.error(error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get a specific account with transaction details by ID
// Endpoint: GET /api/accounts/:id/transactions
// Request: { id: string }
// Response: { account: Account & { transactions: Array<Expense> } }
export const getAccountWithTransactions = async (id: string) => {
  try {
    const response = await api.get(`/api/accounts/${id}/transactions`);
    return response.data;
  } catch (error: any) {
    console.error(error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get accounts by type
// Endpoint: GET /api/accounts/type/:type
// Request: { type: "ASSET" | "LIABILITY" | "EQUITY" | "INCOME" | "EXPENSE" }
// Response: { accounts: Array<Account> }
export const getAccountsByType = async (type: string) => {
  try {
    const response = await api.get(`/api/accounts/type/${type}`);
    return response.data;
  } catch (error: any) {
    console.error(error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get a specific account by ID
// Endpoint: GET /api/accounts/:id
// Request: { id: string }
// Response: { account: Account }
export const getAccountById = async (id: string) => {
  try {
    const response = await api.get(`/api/accounts/${id}`);
    return response.data;
  } catch (error: any) {
    console.error(error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Create a new account
// Endpoint: POST /api/accounts
// Request: { name: string, code: string, type: string, parentAccount?: string, description?: string }
// Response: { account: Account, message: string }
export const createAccount = async (accountData: {
  name: string;
  code: string;
  type: string;
  parentAccount?: string;
  description?: string;
}) => {
  try {
    const response = await api.post('/api/accounts', accountData);
    return response.data;
  } catch (error: any) {
    console.error(error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Update an existing account
// Endpoint: PUT /api/accounts/:id
// Request: { name?: string, description?: string, isActive?: boolean }
// Response: { account: Account, message: string }
export const updateAccount = async (id: string, updateData: {
  name?: string;
  description?: string;
  isActive?: boolean;
}) => {
  try {
    const response = await api.put(`/api/accounts/${id}`, updateData);
    return response.data;
  } catch (error: any) {
    console.error(error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Delete an account (soft delete)
// Endpoint: DELETE /api/accounts/:id
// Request: { id: string }
// Response: { message: string }
export const deleteAccount = async (id: string) => {
  try {
    const response = await api.delete(`/api/accounts/${id}`);
    return response.data;
  } catch (error: any) {
    console.error(error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Create default accounts for the authenticated user
// Endpoint: POST /api/accounts/setup-defaults
// Request: {}
// Response: { accounts: Array<Account>, message: string }
export const setupDefaultAccounts = async () => {
  try {
    const response = await api.post('/api/accounts/setup-defaults');
    return response.data;
  } catch (error: any) {
    console.error(error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};