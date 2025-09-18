const Category = require('../models/Category');

/**
 * Get all categories
 * @returns {Promise<Array>} Array of all categories
 */
const getAllCategories = async () => {
  try {
    console.log('📋 Fetching all categories from database');
    const categories = await Category.find({}).sort({ type: 1, name: 1 });
    console.log(`✅ Retrieved ${categories.length} categories`);
    return categories;
  } catch (error) {
    console.error('❌ Error fetching categories:', error.message);
    console.error(error.stack);
    throw new Error('Failed to fetch categories');
  }
};

/**
 * Get categories by type (income/expense)
 * @param {string} type - Category type ('income' or 'expense')
 * @returns {Promise<Array>} Array of categories of specified type
 */
const getCategoriesByType = async (type) => {
  try {
    if (!['income', 'expense'].includes(type)) {
      throw new Error('Invalid category type. Must be "income" or "expense"');
    }

    console.log(`📋 Fetching ${type} categories from database`);
    const categories = await Category.find({ type }).sort({ name: 1 });
    console.log(`✅ Retrieved ${categories.length} ${type} categories`);
    return categories;
  } catch (error) {
    console.error(`❌ Error fetching ${type} categories:`, error.message);
    console.error(error.stack);
    throw error;
  }
};

/**
 * Create a new category
 * @param {Object} categoryData - Category data
 * @returns {Promise<Object>} Created category
 */
const createCategory = async (categoryData) => {
  try {
    console.log('➕ Creating new category:', categoryData.name);

    const category = new Category(categoryData);
    const savedCategory = await category.save();

    console.log(`✅ Successfully created category: ${savedCategory.name}`);
    return savedCategory;
  } catch (error) {
    console.error('❌ Error creating category:', error.message);
    console.error(error.stack);

    if (error.code === 11000) {
      throw new Error('Category with this name already exists for this type');
    }

    throw new Error('Failed to create category');
  }
};

/**
 * Update an existing category
 * @param {string} categoryId - Category ID
 * @param {Object} updateData - Data to update
 * @returns {Promise<Object>} Updated category
 */
const updateCategory = async (categoryId, updateData) => {
  try {
    console.log(`📝 Updating category: ${categoryId}`);

    const updatedCategory = await Category.findByIdAndUpdate(
      categoryId,
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedCategory) {
      throw new Error('Category not found');
    }

    console.log(`✅ Successfully updated category: ${updatedCategory.name}`);
    return updatedCategory;
  } catch (error) {
    console.error('❌ Error updating category:', error.message);
    console.error(error.stack);

    if (error.code === 11000) {
      throw new Error('Category with this name already exists for this type');
    }

    throw error;
  }
};

/**
 * Delete a category
 * @param {string} categoryId - Category ID
 * @returns {Promise<Object>} Deleted category
 */
const deleteCategory = async (categoryId) => {
  try {
    console.log(`🗑️ Deleting category: ${categoryId}`);

    const deletedCategory = await Category.findById(categoryId);

    if (!deletedCategory) {
      throw new Error('Category not found');
    }

    // Don't allow deletion of default categories
    if (deletedCategory.isDefault) {
      throw new Error('Cannot delete default categories');
    }

    await Category.findByIdAndDelete(categoryId);

    console.log(`✅ Successfully deleted category: ${deletedCategory.name}`);
    return deletedCategory;
  } catch (error) {
    console.error('❌ Error deleting category:', error.message);
    console.error(error.stack);
    throw error;
  }
};

/**
 * Get category by ID
 * @param {string} categoryId - Category ID
 * @returns {Promise<Object>} Category
 */
const getCategoryById = async (categoryId) => {
  try {
    console.log(`🔍 Fetching category by ID: ${categoryId}`);

    const category = await Category.findById(categoryId);

    if (!category) {
      throw new Error('Category not found');
    }

    console.log(`✅ Found category: ${category.name}`);
    return category;
  } catch (error) {
    console.error('❌ Error fetching category by ID:', error.message);
    console.error(error.stack);
    throw error;
  }
};

module.exports = {
  getAllCategories,
  getCategoriesByType,
  createCategory,
  updateCategory,
  deleteCategory,
  getCategoryById,
};