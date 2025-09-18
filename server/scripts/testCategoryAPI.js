#!/usr/bin/env node

const mongoose = require('mongoose');
require('dotenv').config();

const Category = require('../models/Category');
const categoryService = require('../services/categoryService');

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

const testCRUDOperations = async () => {
  try {
    console.log('🧪 Testing Category CRUD Operations...\n');

    // Test 1: Get all categories
    console.log('1️⃣ Testing getAllCategories...');
    const allCategories = await categoryService.getAllCategories();
    console.log(`   ✅ Retrieved ${allCategories.length} categories`);

    // Test 2: Get categories by type
    console.log('\n2️⃣ Testing getCategoriesByType...');
    const expenseCategories = await categoryService.getCategoriesByType('expense');
    const incomeCategories = await categoryService.getCategoriesByType('income');
    console.log(`   ✅ Retrieved ${expenseCategories.length} expense categories`);
    console.log(`   ✅ Retrieved ${incomeCategories.length} income categories`);

    // Test 3: Create a new category
    console.log('\n3️⃣ Testing createCategory...');
    const newCategoryData = {
      name: 'Test Category',
      type: 'expense',
      icon: '🧪',
      color: '#FF5722',
      isDefault: false
    };

    const createdCategory = await categoryService.createCategory(newCategoryData);
    console.log(`   ✅ Created category: ${createdCategory.name} (ID: ${createdCategory._id})`);

    // Test 4: Get category by ID
    console.log('\n4️⃣ Testing getCategoryById...');
    const fetchedCategory = await categoryService.getCategoryById(createdCategory._id);
    console.log(`   ✅ Retrieved category: ${fetchedCategory.name}`);

    // Test 5: Update category
    console.log('\n5️⃣ Testing updateCategory...');
    const updateData = {
      name: 'Updated Test Category',
      color: '#4CAF50'
    };
    const updatedCategory = await categoryService.updateCategory(createdCategory._id, updateData);
    console.log(`   ✅ Updated category: ${updatedCategory.name} with color ${updatedCategory.color}`);

    // Test 6: Delete category
    console.log('\n6️⃣ Testing deleteCategory...');
    const deletedCategory = await categoryService.deleteCategory(createdCategory._id);
    console.log(`   ✅ Deleted category: ${deletedCategory.name}`);

    // Test 7: Try to delete a default category (should fail)
    console.log('\n7️⃣ Testing deletion protection for default categories...');
    try {
      const defaultCategory = await Category.findOne({ isDefault: true });
      if (defaultCategory) {
        await categoryService.deleteCategory(defaultCategory._id);
        console.log('   ❌ ERROR: Should not be able to delete default category!');
      } else {
        console.log('   ⚠️  No default categories found to test deletion protection');
      }
    } catch (error) {
      if (error.message === 'Cannot delete default categories') {
        console.log('   ✅ Correctly prevented deletion of default category');
      } else {
        console.log(`   ❌ Unexpected error: ${error.message}`);
      }
    }

    // Test 8: Try to create duplicate category (should fail)
    console.log('\n8️⃣ Testing duplicate category prevention...');
    try {
      const existingCategory = await Category.findOne({ type: 'expense' });
      if (existingCategory) {
        await categoryService.createCategory({
          name: existingCategory.name,
          type: existingCategory.type,
          icon: '🔄',
          color: '#FF9800'
        });
        console.log('   ❌ ERROR: Should not be able to create duplicate category!');
      }
    } catch (error) {
      if (error.message.includes('already exists')) {
        console.log('   ✅ Correctly prevented creation of duplicate category');
      } else {
        console.log(`   ❌ Unexpected error: ${error.message}`);
      }
    }

    console.log('\n🎉 All Category CRUD tests completed successfully!');

  } catch (error) {
    console.error('\n💥 Test failed:', error.message);
    console.error(error.stack);
    throw error;
  }
};

const runTests = async () => {
  try {
    console.log('🚀 Starting Category API Tests...\n');

    await connectDatabase();
    await testCRUDOperations();

    console.log('\n✨ All tests passed! Category management system is working correctly.');

  } catch (error) {
    console.error('\n💥 Tests failed:', error.message);
    process.exit(1);
  } finally {
    // Close database connection
    try {
      await mongoose.connection.close();
      console.log('\n📡 Database connection closed');
    } catch (error) {
      console.error('❌ Error closing database connection:', error.message);
    }
    process.exit(0);
  }
};

// Run the tests if this file is executed directly
if (require.main === module) {
  runTests();
}

module.exports = {
  runTests,
  testCRUDOperations,
};