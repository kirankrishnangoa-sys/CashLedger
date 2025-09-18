// Load environment variables
require("dotenv").config();
const mongoose = require('mongoose');
const { connectDB } = require('../config/database');
const { generatePasswordHash } = require('../utils/password');

// Import models
const User = require('../models/User');
const Account = require('../models/Account');
const Category = require('../models/Category');
const Expense = require('../models/Expense');

const seedAdmin = async () => {
  try {
    console.log('🌱 Starting admin and sample data seeding...');

    // Connect to database
    await connectDB();
    console.log('📡 Connected to database');

    // Create admin user
    const adminUser = await createAdminUser();

    // Create default categories
    await createDefaultCategories();

    // Create default accounts for admin user
    await createDefaultAccounts(adminUser._id);

    // Create sample transactions
    await createSampleTransactions(adminUser._id);

    console.log('\n✅ Admin and sample data seeding completed successfully!');
    console.log('📋 Admin Credentials:');
    console.log('   Email: admin@cashledger.com');
    console.log('   Password: admin123!');
    console.log('   Role: ADMIN');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error during seeding:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
};

const createAdminUser = async () => {
  console.log('\n👤 Creating admin user...');

  const adminEmail = 'admin@cashledger.com';
  const adminPassword = 'admin123!';

  // Check if admin user already exists
  let adminUser = await User.findOne({ email: adminEmail });

  if (adminUser) {
    console.log('ℹ️ Admin user already exists, updating...');

    // Update existing admin user
    adminUser.password = await generatePasswordHash(adminPassword);
    adminUser.role = 'admin';
    adminUser.isActive = true;
    await adminUser.save();

    console.log('✅ Admin user updated successfully');
  } else {
    // Create new admin user
    adminUser = new User({
      email: adminEmail,
      password: await generatePasswordHash(adminPassword),
      role: 'admin',
      isActive: true
    });

    await adminUser.save();
    console.log('✅ Admin user created successfully');
  }

  return adminUser;
};

const createDefaultCategories = async () => {
  console.log('\n📂 Creating default categories...');

  const defaultCategories = [
    // Income Categories
    { name: 'Salary', type: 'income', icon: '💼', color: '#10B981', isDefault: true },
    { name: 'Freelance', type: 'income', icon: '💻', color: '#059669', isDefault: true },
    { name: 'Investment', type: 'income', icon: '📈', color: '#047857', isDefault: true },
    { name: 'Gift', type: 'income', icon: '🎁', color: '#065F46', isDefault: true },
    { name: 'Other Income', type: 'income', icon: '💰', color: '#064E3B', isDefault: true },

    // Expense Categories
    { name: 'Groceries', type: 'expense', icon: '🛒', color: '#EF4444', isDefault: true },
    { name: 'Transportation', type: 'expense', icon: '🚗', color: '#DC2626', isDefault: true },
    { name: 'Dining', type: 'expense', icon: '🍽️', color: '#B91C1C', isDefault: true },
    { name: 'Entertainment', type: 'expense', icon: '🎬', color: '#991B1B', isDefault: true },
    { name: 'Healthcare', type: 'expense', icon: '🏥', color: '#7F1D1D', isDefault: true },
    { name: 'Utilities', type: 'expense', icon: '💡', color: '#F59E0B', isDefault: true },
    { name: 'Rent', type: 'expense', icon: '🏠', color: '#D97706', isDefault: true },
    { name: 'Shopping', type: 'expense', icon: '🛍️', color: '#B45309', isDefault: true },
    { name: 'Education', type: 'expense', icon: '📚', color: '#92400E', isDefault: true },
    { name: 'Other Expense', type: 'expense', icon: '💸', color: '#78350F', isDefault: true }
  ];

  let createdCount = 0;
  let updatedCount = 0;

  for (const categoryData of defaultCategories) {
    const existingCategory = await Category.findOne({
      name: categoryData.name,
      type: categoryData.type
    });

    if (existingCategory) {
      // Update existing category
      Object.assign(existingCategory, categoryData);
      await existingCategory.save();
      updatedCount++;
    } else {
      // Create new category
      const category = new Category(categoryData);
      await category.save();
      createdCount++;
    }
  }

  console.log(`✅ Categories processed - Created: ${createdCount}, Updated: ${updatedCount}`);
};

const createDefaultAccounts = async (userId) => {
  console.log('\n🏦 Creating default accounts...');

  const defaultAccounts = [
    // Asset Accounts
    { name: 'Cash in Hand', code: 'CASH001', type: 'ASSET', description: 'Physical cash', balance: 1000 },
    { name: 'Checking Account', code: 'CHK001', type: 'ASSET', description: 'Primary bank account', balance: 5000 },
    { name: 'Savings Account', code: 'SAV001', type: 'ASSET', description: 'Savings bank account', balance: 10000 },
    { name: 'Credit Card', code: 'CC001', type: 'LIABILITY', description: 'Credit card account', balance: 0 },

    // Income Accounts
    { name: 'Salary Income', code: 'INC001', type: 'INCOME', description: 'Salary and wages', balance: 0 },
    { name: 'Interest Income', code: 'INC002', type: 'INCOME', description: 'Interest from savings', balance: 0 },
    { name: 'Other Income', code: 'INC003', type: 'INCOME', description: 'Miscellaneous income', balance: 0 },

    // Expense Accounts
    { name: 'Food & Dining', code: 'EXP001', type: 'EXPENSE', description: 'Food and restaurant expenses', balance: 0 },
    { name: 'Transportation', code: 'EXP002', type: 'EXPENSE', description: 'Transport and fuel expenses', balance: 0 },
    { name: 'Utilities', code: 'EXP003', type: 'EXPENSE', description: 'Electricity, water, internet', balance: 0 },
    { name: 'Entertainment', code: 'EXP004', type: 'EXPENSE', description: 'Movies, games, leisure', balance: 0 },

    // Equity Account
    { name: 'Opening Balance', code: 'EQT001', type: 'EQUITY', description: 'Initial equity balance', balance: 0 }
  ];

  let createdCount = 0;
  let updatedCount = 0;

  for (const accountData of defaultAccounts) {
    const existingAccount = await Account.findOne({
      code: accountData.code,
      userId: userId
    });

    if (existingAccount) {
      // Update existing account
      Object.assign(existingAccount, { ...accountData, userId });
      await existingAccount.save();
      updatedCount++;
    } else {
      // Create new account
      const account = new Account({ ...accountData, userId, isSystemAccount: true });
      await account.save();
      createdCount++;
    }
  }

  console.log(`✅ Accounts processed - Created: ${createdCount}, Updated: ${updatedCount}`);
};

const createSampleTransactions = async (userId) => {
  console.log('\n💰 Creating sample transactions...');

  // Get some accounts to use for transactions
  const cashAccount = await Account.findOne({ code: 'CASH001', userId });
  const checkingAccount = await Account.findOne({ code: 'CHK001', userId });

  if (!cashAccount || !checkingAccount) {
    console.log('⚠️ Required accounts not found, skipping sample transactions');
    return;
  }

  const sampleTransactions = [
    // Income transactions
    {
      amount: 5000,
      category: 'Salary',
      paymentMethod: 'bank-transfer',
      date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
      description: 'Monthly salary payment',
      counterparty: 'TechCorp Ltd',
      type: 'income',
      userId
    },
    {
      amount: 1000,
      category: 'Freelance',
      paymentMethod: 'bank-transfer',
      date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
      description: 'Web development project',
      counterparty: 'StartupXYZ',
      type: 'income',
      userId
    },

    // Expense transactions
    {
      amount: 150,
      category: 'Groceries',
      paymentMethod: 'card',
      date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000), // 6 days ago
      description: 'Weekly grocery shopping',
      counterparty: 'SuperMart',
      type: 'expense',
      userId
    },
    {
      amount: 45,
      category: 'Transportation',
      paymentMethod: 'upi',
      date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
      description: 'Taxi fare to office',
      counterparty: 'UberCab',
      type: 'expense',
      userId
    },
    {
      amount: 80,
      category: 'Dining',
      paymentMethod: 'cash',
      date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      description: 'Dinner with friends',
      counterparty: 'Italian Restaurant',
      type: 'expense',
      userId
    },
    {
      amount: 25,
      category: 'Entertainment',
      paymentMethod: 'card',
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      description: 'Movie tickets',
      counterparty: 'Cinema Hall',
      type: 'expense',
      userId
    },
    {
      amount: 200,
      category: 'Utilities',
      paymentMethod: 'bank-transfer',
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
      description: 'Electricity bill payment',
      counterparty: 'Power Company',
      type: 'expense',
      userId
    },
    {
      amount: 120,
      category: 'Shopping',
      paymentMethod: 'card',
      date: new Date(), // Today
      description: 'New clothes shopping',
      counterparty: 'Fashion Store',
      type: 'expense',
      userId
    }
  ];

  let createdCount = 0;

  for (const transactionData of sampleTransactions) {
    // Check if similar transaction already exists
    const existingTransaction = await Expense.findOne({
      userId: transactionData.userId,
      description: transactionData.description,
      amount: transactionData.amount,
      counterparty: transactionData.counterparty
    });

    if (!existingTransaction) {
      const transaction = new Expense(transactionData);
      await transaction.save();
      createdCount++;
    }
  }

  console.log(`✅ Sample transactions created: ${createdCount}`);
};

// Run the seeding script
seedAdmin();