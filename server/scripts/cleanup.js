// Load environment variables
require("dotenv").config();
const mongoose = require('mongoose');
const { connectDB } = require('../config/database');

// Import models
const User = require('../models/User');
const Account = require('../models/Account');
const Category = require('../models/Category');
const Expense = require('../models/Expense');

const cleanup = async () => {
  try {
    console.log('🧹 Starting database cleanup...');

    // Connect to database
    await connectDB();
    console.log('📡 Connected to database');

    // Get command line arguments
    const args = process.argv.slice(2);
    const command = args[0] || 'help';

    switch (command) {
      case 'all':
        await cleanupAllData();
        break;

      case 'users':
        await cleanupCollection('users', User);
        break;

      case 'expenses':
        await cleanupCollection('expenses', Expense);
        break;

      case 'accounts':
        await cleanupCollection('accounts', Account);
        break;

      case 'categories':
        await cleanupCollection('categories', Category);
        break;

      case 'user-data':
        const userId = args[1];
        if (!userId) {
          console.log('❌ User ID required. Usage: npm run cleanup user-data <userId>');
          process.exit(1);
        }
        await cleanupUserData(userId);
        break;

      case 'non-admin-users':
        await cleanupNonAdminUsers();
        break;

      case 'test-data':
        await cleanupTestData();
        break;

      case 'help':
      default:
        showHelp();
        process.exit(0);
    }

    console.log('✅ Database cleanup completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during database cleanup:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
};

const cleanupAllData = async () => {
  console.log('🗑️ Cleaning up all data...');

  const collections = [
    { name: 'expenses', model: Expense },
    { name: 'accounts', model: Account },
    { name: 'categories', model: Category },
    { name: 'users', model: User }
  ];

  for (const collection of collections) {
    const count = await collection.model.countDocuments();
    await collection.model.deleteMany({});
    console.log(`🗑️ Deleted ${count} records from ${collection.name} collection`);
  }

  console.log('🧹 All data has been cleaned up');
};

const cleanupCollection = async (collectionName, model) => {
  console.log(`🗑️ Cleaning up ${collectionName} collection...`);

  const count = await model.countDocuments();
  await model.deleteMany({});
  console.log(`🗑️ Deleted ${count} records from ${collectionName} collection`);
};

const cleanupUserData = async (userId) => {
  console.log(`🗑️ Cleaning up data for user: ${userId}`);

  // Validate user exists
  const user = await User.findById(userId);
  if (!user) {
    console.log('❌ User not found');
    process.exit(1);
  }

  console.log(`👤 Found user: ${user.email}`);

  // Delete user's expenses
  const expenseCount = await Expense.countDocuments({ userId });
  await Expense.deleteMany({ userId });
  console.log(`🗑️ Deleted ${expenseCount} expenses for user`);

  // Delete user's accounts
  const accountCount = await Account.countDocuments({ userId });
  await Account.deleteMany({ userId });
  console.log(`🗑️ Deleted ${accountCount} accounts for user`);

  console.log(`✅ Cleaned up all data for user: ${user.email}`);
};

const cleanupNonAdminUsers = async () => {
  console.log('🗑️ Cleaning up non-admin users and their data...');

  // Find non-admin users
  const nonAdminUsers = await User.find({ role: { $ne: 'admin' } });
  console.log(`👥 Found ${nonAdminUsers.length} non-admin users`);

  for (const user of nonAdminUsers) {
    console.log(`🗑️ Cleaning up data for user: ${user.email}`);

    // Delete user's expenses
    const expenseCount = await Expense.countDocuments({ userId: user._id });
    await Expense.deleteMany({ userId: user._id });
    console.log(`  📊 Deleted ${expenseCount} expenses`);

    // Delete user's accounts
    const accountCount = await Account.countDocuments({ userId: user._id });
    await Account.deleteMany({ userId: user._id });
    console.log(`  🏦 Deleted ${accountCount} accounts`);

    // Delete the user
    await User.deleteOne({ _id: user._id });
    console.log(`  👤 Deleted user: ${user.email}`);
  }

  console.log('✅ Cleaned up all non-admin users and their data');
};

const cleanupTestData = async () => {
  console.log('🗑️ Cleaning up test data...');

  // Delete expenses with test-related descriptions
  const testExpenseCount = await Expense.countDocuments({
    $or: [
      { description: { $regex: /test/i } },
      { counterparty: { $regex: /test/i } },
      { category: { $regex: /test/i } }
    ]
  });

  await Expense.deleteMany({
    $or: [
      { description: { $regex: /test/i } },
      { counterparty: { $regex: /test/i } },
      { category: { $regex: /test/i } }
    ]
  });
  console.log(`🗑️ Deleted ${testExpenseCount} test expenses`);

  // Delete test accounts
  const testAccountCount = await Account.countDocuments({
    $or: [
      { name: { $regex: /test/i } },
      { description: { $regex: /test/i } }
    ]
  });

  await Account.deleteMany({
    $or: [
      { name: { $regex: /test/i } },
      { description: { $regex: /test/i } }
    ]
  });
  console.log(`🗑️ Deleted ${testAccountCount} test accounts`);

  // Delete test categories
  const testCategoryCount = await Category.countDocuments({
    name: { $regex: /test/i }
  });

  await Category.deleteMany({
    name: { $regex: /test/i }
  });
  console.log(`🗑️ Deleted ${testCategoryCount} test categories`);

  // Delete test users (but not admin)
  const testUserCount = await User.countDocuments({
    email: { $regex: /test/i },
    role: { $ne: 'admin' }
  });

  await User.deleteMany({
    email: { $regex: /test/i },
    role: { $ne: 'admin' }
  });
  console.log(`🗑️ Deleted ${testUserCount} test users`);

  console.log('✅ Cleaned up all test data');
};

const showHelp = () => {
  console.log(`
🧹 Database Cleanup Script

Usage: node scripts/cleanup.js <command> [arguments]

Available Commands:
  all                    - Clean up all data from all collections
  users                  - Clean up all users
  expenses               - Clean up all expenses
  accounts               - Clean up all accounts
  categories             - Clean up all categories
  user-data <userId>     - Clean up data for specific user ID
  non-admin-users        - Clean up all non-admin users and their data
  test-data              - Clean up test data (entries containing 'test')
  help                   - Show this help message

Examples:
  node scripts/cleanup.js all
  node scripts/cleanup.js users
  node scripts/cleanup.js user-data 507f1f77bcf86cd799439011
  node scripts/cleanup.js test-data
  node scripts/cleanup.js non-admin-users

⚠️  Warning: These operations are irreversible. Make sure you have backups!
  `);
};

// Run the cleanup script
cleanup();