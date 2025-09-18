// Load environment variables
require("dotenv").config();
const axios = require('axios');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { connectDB } = require('../config/database');

const API_BASE_URL = 'http://localhost:3000';

const testExpenseAPI = async () => {
  try {
    console.log('🧪 Starting Expense API testing...');

    // Connect to database to get a user for auth
    await connectDB();

    // Find a user to test with
    const user = await User.findOne();
    if (!user) {
      console.log('⚠️ No users found. Please create a user first.');
      process.exit(1);
    }

    // Create a JWT token for the user
    const token = jwt.sign(
      { sub: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    console.log(`👤 Testing with user: ${user.email}`);

    // Test headers
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };

    console.log('\n🔍 Testing GET /api/expenses - Get all expenses');
    try {
      const response = await axios.get(`${API_BASE_URL}/api/expenses`, { headers });
      console.log(`✅ Status: ${response.status}`);
      console.log(`📊 Retrieved ${response.data.expenses?.length || 0} expenses`);
    } catch (error) {
      console.error(`❌ GET /api/expenses failed:`, error.response?.data || error.message);
    }

    console.log('\n📊 Testing GET /api/expenses/stats/summary - Get expense statistics');
    try {
      const response = await axios.get(`${API_BASE_URL}/api/expenses/stats/summary`, { headers });
      console.log(`✅ Status: ${response.status}`);
      console.log('📈 Stats:', response.data.stats);
    } catch (error) {
      console.error(`❌ GET /api/expenses/stats/summary failed:`, error.response?.data || error.message);
    }

    console.log('\n➕ Testing POST /api/expenses - Create new expense');
    try {
      const newExpense = {
        amount: 1500,
        category: 'Testing',
        paymentMethod: 'card',
        date: new Date().toISOString().split('T')[0],
        description: 'Test expense from API testing script',
        counterparty: 'Test Merchant',
        type: 'expense'
      };

      const response = await axios.post(`${API_BASE_URL}/api/expenses`, newExpense, { headers });
      console.log(`✅ Status: ${response.status}`);
      console.log(`💰 Created expense: ${response.data.expense?.description}`);

      const createdExpenseId = response.data.expense?._id;

      if (createdExpenseId) {
        console.log(`\n🔍 Testing GET /api/expenses/${createdExpenseId} - Get expense by ID`);
        try {
          const getResponse = await axios.get(`${API_BASE_URL}/api/expenses/${createdExpenseId}`, { headers });
          console.log(`✅ Status: ${getResponse.status}`);
          console.log(`📝 Found expense: ${getResponse.data.expense?.description}`);
        } catch (error) {
          console.error(`❌ GET /api/expenses/${createdExpenseId} failed:`, error.response?.data || error.message);
        }

        console.log(`\n📝 Testing PUT /api/expenses/${createdExpenseId} - Update expense`);
        try {
          const updateData = {
            amount: 2000,
            description: 'Updated test expense from API testing script'
          };

          const updateResponse = await axios.put(`${API_BASE_URL}/api/expenses/${createdExpenseId}`, updateData, { headers });
          console.log(`✅ Status: ${updateResponse.status}`);
          console.log(`✏️ Updated expense: ${updateResponse.data.expense?.description}`);
        } catch (error) {
          console.error(`❌ PUT /api/expenses/${createdExpenseId} failed:`, error.response?.data || error.message);
        }

        console.log(`\n🗑️ Testing DELETE /api/expenses/${createdExpenseId} - Delete expense`);
        try {
          const deleteResponse = await axios.delete(`${API_BASE_URL}/api/expenses/${createdExpenseId}`, { headers });
          console.log(`✅ Status: ${deleteResponse.status}`);
          console.log(`🗑️ Deleted expense: ${deleteResponse.data.expense?.description}`);
        } catch (error) {
          console.error(`❌ DELETE /api/expenses/${createdExpenseId} failed:`, error.response?.data || error.message);
        }
      }
    } catch (error) {
      console.error(`❌ POST /api/expenses failed:`, error.response?.data || error.message);
    }

    console.log('\n🔍 Testing GET /api/expenses with filters - Filter by type');
    try {
      const response = await axios.get(`${API_BASE_URL}/api/expenses?type=income`, { headers });
      console.log(`✅ Status: ${response.status}`);
      console.log(`💰 Retrieved ${response.data.expenses?.length || 0} income records`);
    } catch (error) {
      console.error(`❌ GET /api/expenses?type=income failed:`, error.response?.data || error.message);
    }

    console.log('\n✅ Expense API testing completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during API testing:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
};

// Run the test script
testExpenseAPI();