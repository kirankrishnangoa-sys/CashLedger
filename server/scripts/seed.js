#!/usr/bin/env node

const mongoose = require('mongoose');
require('dotenv').config();

const User = require('../models/User');
const Category = require('../models/Category');
const { generatePasswordHash } = require('../utils/password');
const { ROLES } = require('../../shared/config/roles');

// Default categories data
const defaultCategories = [
  // Expense categories
  { name: 'Groceries', type: 'expense', icon: '🛒', color: '#10B981', isDefault: true },
  { name: 'Transportation', type: 'expense', icon: '🚗', color: '#3B82F6', isDefault: true },
  { name: 'Food & Dining', type: 'expense', icon: '🍽️', color: '#F59E0B', isDefault: true },
  { name: 'Entertainment', type: 'expense', icon: '🎬', color: '#8B5CF6', isDefault: true },
  { name: 'Healthcare', type: 'expense', icon: '🏥', color: '#EF4444', isDefault: true },
  { name: 'Shopping', type: 'expense', icon: '🛍️', color: '#EC4899', isDefault: true },
  { name: 'Utilities', type: 'expense', icon: '⚡', color: '#6B7280', isDefault: true },
  { name: 'Education', type: 'expense', icon: '📚', color: '#F97316', isDefault: true },
  { name: 'Insurance', type: 'expense', icon: '🛡️', color: '#14B8A6', isDefault: true },
  { name: 'Travel', type: 'expense', icon: '✈️', color: '#06B6D4', isDefault: true },

  // Income categories
  { name: 'Salary', type: 'income', icon: '💰', color: '#059669', isDefault: true },
  { name: 'Freelance', type: 'income', icon: '💻', color: '#0D9488', isDefault: true },
  { name: 'Investment', type: 'income', icon: '📈', color: '#7C3AED', isDefault: true },
  { name: 'Business', type: 'income', icon: '🏢', color: '#DC2626', isDefault: true },
  { name: 'Rental', type: 'income', icon: '🏠', color: '#16A34A', isDefault: true },
];

// Admin user data
const adminUserData = {
  email: 'admin@cashledger.com',
  role: ROLES.ADMIN,
  isActive: true,
};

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

const seedCategories = async () => {
  try {
    console.log('🌱 Seeding default categories...');

    // Check if categories already exist
    const existingCategories = await Category.countDocuments();
    if (existingCategories > 0) {
      console.log(`📋 Found ${existingCategories} existing categories, skipping category seeding`);
      return;
    }

    // Insert default categories
    const categories = await Category.insertMany(defaultCategories);
    console.log(`✅ Successfully seeded ${categories.length} categories`);

    categories.forEach(category => {
      console.log(`   - ${category.name} (${category.type})`);
    });

  } catch (error) {
    console.error('❌ Error seeding categories:', error.message);
    throw error;
  }
};

const seedAdminUser = async () => {
  try {
    console.log('👤 Seeding admin user...');

    // Check if admin user already exists
    const existingAdmin = await User.findOne({ email: adminUserData.email });
    if (existingAdmin) {
      console.log('👑 Admin user already exists, skipping admin user seeding');
      return;
    }

    // Get admin password from environment or use default
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

    // Hash the password
    const hashedPassword = await generatePasswordHash(adminPassword);

    // Create admin user
    const adminUser = new User({
      ...adminUserData,
      password: hashedPassword,
    });

    await adminUser.save();
    console.log('✅ Successfully created admin user');
    console.log(`   Email: ${adminUserData.email}`);
    console.log(`   Password: ${adminPassword}`);
    console.log('   ⚠️  Please change the admin password after first login!');

  } catch (error) {
    console.error('❌ Error seeding admin user:', error.message);
    throw error;
  }
};

const runSeed = async () => {
  try {
    console.log('🚀 Starting database seeding process...');
    console.log('');

    await connectDatabase();

    await seedCategories();
    console.log('');

    await seedAdminUser();
    console.log('');

    console.log('🎉 Database seeding completed successfully!');

  } catch (error) {
    console.error('💥 Seeding process failed:', error.message);
    console.error(error.stack);
    process.exit(1);
  } finally {
    // Close database connection
    try {
      await mongoose.connection.close();
      console.log('📡 Database connection closed');
    } catch (error) {
      console.error('❌ Error closing database connection:', error.message);
    }
    process.exit(0);
  }
};

// Run the seed script if this file is executed directly
if (require.main === module) {
  runSeed();
}

module.exports = {
  runSeed,
  seedCategories,
  seedAdminUser,
  defaultCategories,
};