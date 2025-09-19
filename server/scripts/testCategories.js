#!/usr/bin/env node

const mongoose = require('mongoose');
require('dotenv').config();

const Category = require('../models/Category');

const connectDatabase = async () => {
  try {
    const mongoUrl = process.env.DATABASE_URL || 'mongodb://localhost/myDb';
    await mongoose.connect(mongoUrl);
    console.log('✅ Connected to MongoDB successfully');
  } catch (error) {
    console.error('❌ Error connecting to MongoDB:', error.message);
    throw error;
  }
};

const testCategories = async () => {
  try {
    console.log('🧪 Testing categories functionality...');
    console.log('');

    // Get all categories
    const allCategories = await Category.find({}).sort({ type: 1, name: 1 });
    console.log(`📋 Total categories found: ${allCategories.length}`);

    // Group by type
    const incomeCategories = allCategories.filter(cat => cat.type === 'income');
    const expenseCategories = allCategories.filter(cat => cat.type === 'expense');

    console.log(`💰 Income categories: ${incomeCategories.length}`);
    incomeCategories.forEach(cat => {
      console.log(`   - ${cat.name} (${cat.icon})`);
    });

    console.log('');
    console.log(`💸 Expense categories: ${expenseCategories.length}`);
    expenseCategories.forEach(cat => {
      console.log(`   - ${cat.name} (${cat.icon})`);
    });

    console.log('');
    console.log('✅ Categories test completed successfully!');

  } catch (error) {
    console.error('❌ Error testing categories:', error.message);
    console.error(error.stack);
    throw error;
  }
};

const runTest = async () => {
  try {
    await connectDatabase();
    await testCategories();
  } catch (error) {
    console.error('💥 Test failed:', error.message);
    process.exit(1);
  } finally {
    try {
      await mongoose.connection.close();
      console.log('📡 Database connection closed');
    } catch (error) {
      console.error('❌ Error closing database connection:', error.message);
    }
    process.exit(0);
  }
};

// Run the test if this file is executed directly
if (require.main === module) {
  runTest();
}

module.exports = { runTest };