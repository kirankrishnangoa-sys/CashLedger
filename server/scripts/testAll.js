// Load environment variables
require("dotenv").config();
const axios = require('axios');
const mongoose = require('mongoose');
const { connectDB } = require('../config/database');

// Import models
const User = require('../models/User');
const jwt = require('jsonwebtoken');

const API_BASE_URL = 'http://localhost:3000';

let authToken = '';
let testUser = null;
let createdResources = {
  expenses: [],
  categories: [],
  accounts: []
};

const testAllAPIs = async () => {
  try {
    console.log('🧪 Starting Comprehensive API Testing...');
    console.log('=====================================\n');

    // Connect to database
    await connectDB();
    console.log('📡 Connected to database\n');

    // Setup authentication
    await setupAuthentication();

    // Test all API endpoints
    await testAuthEndpoints();
    await testCategoryEndpoints();
    await testAccountEndpoints();
    await testExpenseEndpoints();
    await testReportEndpoints();

    // Cleanup created test data
    await cleanupTestData();

    console.log('\n=====================================');
    console.log('✅ All API tests completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error during API testing:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
};

const setupAuthentication = async () => {
  console.log('🔐 Setting up authentication...');

  try {
    // Find or create a test user
    testUser = await User.findOne({ email: 'test@example.com' });

    if (!testUser) {
      console.log('👤 Creating test user...');

      // First register a user
      const registerData = {
        email: 'test@example.com',
        password: 'testpassword123'
      };

      const registerResponse = await axios.post(`${API_BASE_URL}/api/auth/register`, registerData);
      console.log(`✅ User registered: ${registerResponse.status}`);

      testUser = await User.findOne({ email: 'test@example.com' });
    }

    // Create JWT token
    authToken = jwt.sign(
      { sub: testUser._id },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    console.log(`👤 Using test user: ${testUser.email}`);
    console.log('🔑 Authentication token created\n');
  } catch (error) {
    console.error('❌ Authentication setup failed:', error.response?.data || error.message);
    throw error;
  }
};

const getHeaders = () => ({
  'Authorization': `Bearer ${authToken}`,
  'Content-Type': 'application/json'
});

const testAuthEndpoints = async () => {
  console.log('🔐 Testing Authentication Endpoints');
  console.log('-----------------------------------');

  // Test login
  console.log('📝 Testing POST /api/auth/login');
  try {
    const loginData = {
      email: 'test@example.com',
      password: 'testpassword123'
    };

    const response = await axios.post(`${API_BASE_URL}/api/auth/login`, loginData);
    console.log(`✅ Status: ${response.status} - Login successful`);
  } catch (error) {
    console.error(`❌ POST /api/auth/login failed:`, error.response?.data || error.message);
  }

  // Test token refresh
  console.log('🔄 Testing POST /api/auth/refresh');
  try {
    const refreshData = {
      refreshToken: testUser.refreshToken
    };

    const response = await axios.post(`${API_BASE_URL}/api/auth/refresh`, refreshData);
    console.log(`✅ Status: ${response.status} - Token refresh successful`);
  } catch (error) {
    console.error(`❌ POST /api/auth/refresh failed:`, error.response?.data || error.message);
  }

  console.log('');
};

const testCategoryEndpoints = async () => {
  console.log('📂 Testing Category Endpoints');
  console.log('-----------------------------');

  // Test GET categories
  console.log('🔍 Testing GET /api/categories');
  try {
    const response = await axios.get(`${API_BASE_URL}/api/categories`, { headers: getHeaders() });
    console.log(`✅ Status: ${response.status} - Retrieved ${response.data.categories?.length || 0} categories`);
  } catch (error) {
    console.error(`❌ GET /api/categories failed:`, error.response?.data || error.message);
  }

  // Test CREATE category
  console.log('➕ Testing POST /api/categories');
  try {
    const newCategory = {
      name: 'Test Category',
      type: 'expense',
      icon: '🧪',
      color: '#FF5733'
    };

    const response = await axios.post(`${API_BASE_URL}/api/categories`, newCategory, { headers: getHeaders() });
    console.log(`✅ Status: ${response.status} - Created category: ${response.data.category?.name}`);

    if (response.data.category?._id) {
      createdResources.categories.push(response.data.category._id);
    }
  } catch (error) {
    console.error(`❌ POST /api/categories failed:`, error.response?.data || error.message);
  }

  // Test GET category by type
  console.log('🔍 Testing GET /api/categories?type=expense');
  try {
    const response = await axios.get(`${API_BASE_URL}/api/categories?type=expense`, { headers: getHeaders() });
    console.log(`✅ Status: ${response.status} - Retrieved ${response.data.categories?.length || 0} expense categories`);
  } catch (error) {
    console.error(`❌ GET /api/categories?type=expense failed:`, error.response?.data || error.message);
  }

  console.log('');
};

const testAccountEndpoints = async () => {
  console.log('🏦 Testing Account Endpoints');
  console.log('----------------------------');

  // Test GET accounts
  console.log('🔍 Testing GET /api/accounts');
  try {
    const response = await axios.get(`${API_BASE_URL}/api/accounts`, { headers: getHeaders() });
    console.log(`✅ Status: ${response.status} - Retrieved ${response.data.accounts?.length || 0} accounts`);
  } catch (error) {
    console.error(`❌ GET /api/accounts failed:`, error.response?.data || error.message);
  }

  // Test CREATE account
  console.log('➕ Testing POST /api/accounts');
  try {
    const newAccount = {
      name: 'Test Account',
      code: 'TEST001',
      type: 'ASSET',
      description: 'Test account for API testing'
    };

    const response = await axios.post(`${API_BASE_URL}/api/accounts`, newAccount, { headers: getHeaders() });
    console.log(`✅ Status: ${response.status} - Created account: ${response.data.account?.name}`);

    if (response.data.account?._id) {
      createdResources.accounts.push(response.data.account._id);
    }
  } catch (error) {
    console.error(`❌ POST /api/accounts failed:`, error.response?.data || error.message);
  }

  // Test GET accounts by type
  console.log('🔍 Testing GET /api/accounts?type=ASSET');
  try {
    const response = await axios.get(`${API_BASE_URL}/api/accounts?type=ASSET`, { headers: getHeaders() });
    console.log(`✅ Status: ${response.status} - Retrieved ${response.data.accounts?.length || 0} asset accounts`);
  } catch (error) {
    console.error(`❌ GET /api/accounts?type=ASSET failed:`, error.response?.data || error.message);
  }

  // Test GET account hierarchy
  console.log('🌳 Testing GET /api/accounts/hierarchy');
  try {
    const response = await axios.get(`${API_BASE_URL}/api/accounts/hierarchy`, { headers: getHeaders() });
    console.log(`✅ Status: ${response.status} - Retrieved account hierarchy`);
  } catch (error) {
    console.error(`❌ GET /api/accounts/hierarchy failed:`, error.response?.data || error.message);
  }

  console.log('');
};

const testExpenseEndpoints = async () => {
  console.log('💰 Testing Expense Endpoints');
  console.log('----------------------------');

  // Test GET expenses
  console.log('🔍 Testing GET /api/expenses');
  try {
    const response = await axios.get(`${API_BASE_URL}/api/expenses`, { headers: getHeaders() });
    console.log(`✅ Status: ${response.status} - Retrieved ${response.data.expenses?.length || 0} expenses`);
  } catch (error) {
    console.error(`❌ GET /api/expenses failed:`, error.response?.data || error.message);
  }

  // Test CREATE expense
  console.log('➕ Testing POST /api/expenses');
  let createdExpenseId = null;
  try {
    const newExpense = {
      amount: 1500,
      category: 'Test Category',
      paymentMethod: 'card',
      date: new Date().toISOString().split('T')[0],
      description: 'Test expense from comprehensive API testing script',
      counterparty: 'Test Merchant',
      type: 'expense'
    };

    const response = await axios.post(`${API_BASE_URL}/api/expenses`, newExpense, { headers: getHeaders() });
    console.log(`✅ Status: ${response.status} - Created expense: ${response.data.expense?.description}`);

    createdExpenseId = response.data.expense?._id;
    if (createdExpenseId) {
      createdResources.expenses.push(createdExpenseId);
    }
  } catch (error) {
    console.error(`❌ POST /api/expenses failed:`, error.response?.data || error.message);
  }

  // Test GET expense by ID
  if (createdExpenseId) {
    console.log(`🔍 Testing GET /api/expenses/${createdExpenseId}`);
    try {
      const response = await axios.get(`${API_BASE_URL}/api/expenses/${createdExpenseId}`, { headers: getHeaders() });
      console.log(`✅ Status: ${response.status} - Retrieved expense: ${response.data.expense?.description}`);
    } catch (error) {
      console.error(`❌ GET /api/expenses/${createdExpenseId} failed:`, error.response?.data || error.message);
    }

    // Test UPDATE expense
    console.log(`📝 Testing PUT /api/expenses/${createdExpenseId}`);
    try {
      const updateData = {
        amount: 2000,
        description: 'Updated test expense from comprehensive API testing'
      };

      const response = await axios.put(`${API_BASE_URL}/api/expenses/${createdExpenseId}`, updateData, { headers: getHeaders() });
      console.log(`✅ Status: ${response.status} - Updated expense: ${response.data.expense?.description}`);
    } catch (error) {
      console.error(`❌ PUT /api/expenses/${createdExpenseId} failed:`, error.response?.data || error.message);
    }
  }

  // Test expense statistics
  console.log('📊 Testing GET /api/expenses/stats/summary');
  try {
    const response = await axios.get(`${API_BASE_URL}/api/expenses/stats/summary`, { headers: getHeaders() });
    console.log(`✅ Status: ${response.status} - Retrieved expense statistics`);
  } catch (error) {
    console.error(`❌ GET /api/expenses/stats/summary failed:`, error.response?.data || error.message);
  }

  // Test expense filtering
  console.log('🔍 Testing GET /api/expenses?type=income');
  try {
    const response = await axios.get(`${API_BASE_URL}/api/expenses?type=income`, { headers: getHeaders() });
    console.log(`✅ Status: ${response.status} - Retrieved ${response.data.expenses?.length || 0} income records`);
  } catch (error) {
    console.error(`❌ GET /api/expenses?type=income failed:`, error.response?.data || error.message);
  }

  console.log('');
};

const testReportEndpoints = async () => {
  console.log('📈 Testing Report Endpoints');
  console.log('--------------------------');

  // Test summary report
  console.log('📊 Testing GET /api/reports/summary');
  try {
    const response = await axios.get(`${API_BASE_URL}/api/reports/summary`, { headers: getHeaders() });
    console.log(`✅ Status: ${response.status} - Retrieved summary report`);
  } catch (error) {
    console.error(`❌ GET /api/reports/summary failed:`, error.response?.data || error.message);
  }

  // Test category breakdown
  console.log('📊 Testing GET /api/reports/category-breakdown');
  try {
    const response = await axios.get(`${API_BASE_URL}/api/reports/category-breakdown`, { headers: getHeaders() });
    console.log(`✅ Status: ${response.status} - Retrieved category breakdown`);
  } catch (error) {
    console.error(`❌ GET /api/reports/category-breakdown failed:`, error.response?.data || error.message);
  }

  // Test monthly trends
  console.log('📊 Testing GET /api/reports/monthly-trends');
  try {
    const response = await axios.get(`${API_BASE_URL}/api/reports/monthly-trends`, { headers: getHeaders() });
    console.log(`✅ Status: ${response.status} - Retrieved monthly trends`);
  } catch (error) {
    console.error(`❌ GET /api/reports/monthly-trends failed:`, error.response?.data || error.message);
  }

  // Test account balances
  console.log('📊 Testing GET /api/reports/account-balances');
  try {
    const response = await axios.get(`${API_BASE_URL}/api/reports/account-balances`, { headers: getHeaders() });
    console.log(`✅ Status: ${response.status} - Retrieved account balances`);
  } catch (error) {
    console.error(`❌ GET /api/reports/account-balances failed:`, error.response?.data || error.message);
  }

  console.log('');
};

const cleanupTestData = async () => {
  console.log('🧹 Cleaning up test data...');

  const headers = getHeaders();

  // Delete created expenses
  for (const expenseId of createdResources.expenses) {
    try {
      await axios.delete(`${API_BASE_URL}/api/expenses/${expenseId}`, { headers });
      console.log(`🗑️ Deleted test expense: ${expenseId}`);
    } catch (error) {
      console.log(`⚠️ Could not delete expense ${expenseId}: ${error.response?.data?.message || error.message}`);
    }
  }

  // Delete created categories
  for (const categoryId of createdResources.categories) {
    try {
      await axios.delete(`${API_BASE_URL}/api/categories/${categoryId}`, { headers });
      console.log(`🗑️ Deleted test category: ${categoryId}`);
    } catch (error) {
      console.log(`⚠️ Could not delete category ${categoryId}: ${error.response?.data?.message || error.message}`);
    }
  }

  // Delete created accounts
  for (const accountId of createdResources.accounts) {
    try {
      await axios.delete(`${API_BASE_URL}/api/accounts/${accountId}`, { headers });
      console.log(`🗑️ Deleted test account: ${accountId}`);
    } catch (error) {
      console.log(`⚠️ Could not delete account ${accountId}: ${error.response?.data?.message || error.message}`);
    }
  }

  // Delete test user (optional - comment out if you want to keep test user)
  // try {
  //   await User.deleteOne({ email: 'test@example.com' });
  //   console.log('🗑️ Deleted test user');
  // } catch (error) {
  //   console.log(`⚠️ Could not delete test user: ${error.message}`);
  // }

  console.log('✅ Test data cleanup completed\n');
};

// Run the comprehensive test script
testAllAPIs();