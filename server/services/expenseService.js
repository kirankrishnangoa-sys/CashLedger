const Expense = require('../models/Expense');
const mongoose = require('mongoose');

/**
 * Get all expenses for a user with optional filters
 * @param {string} userId - User ID
 * @param {Object} filters - Optional filters
 * @returns {Promise<Array>} Array of expenses
 */
const getExpenses = async (userId, filters = {}) => {
  try {
    console.log(`📋 Fetching expenses for user: ${userId}`);

    // Build query object
    const query = { userId };

    // Apply filters
    if (filters.type && ['income', 'expense'].includes(filters.type)) {
      query.type = filters.type;
    }

    if (filters.category) {
      query.category = filters.category;
    }

    if (filters.dateFrom || filters.dateTo) {
      query.date = {};
      if (filters.dateFrom) {
        query.date.$gte = new Date(filters.dateFrom);
      }
      if (filters.dateTo) {
        query.date.$lte = new Date(filters.dateTo);
      }
    }

    console.log('🔍 Query filters applied:', JSON.stringify(query, null, 2));

    const expenses = await Expense.find(query).sort({ date: -1, createdAt: -1 });
    console.log(`✅ Retrieved ${expenses.length} expenses`);
    return expenses;
  } catch (error) {
    console.error('❌ Error fetching expenses:', error.message);
    console.error(error.stack);
    throw new Error('Failed to fetch expenses');
  }
};

/**
 * Get expense by ID
 * @param {string} expenseId - Expense ID
 * @param {string} userId - User ID (for authorization)
 * @returns {Promise<Object>} Expense object
 */
const getExpenseById = async (expenseId, userId) => {
  try {
    console.log(`🔍 Fetching expense by ID: ${expenseId} for user: ${userId}`);

    if (!mongoose.Types.ObjectId.isValid(expenseId)) {
      throw new Error('Invalid expense ID format');
    }

    const expense = await Expense.findOne({ _id: expenseId, userId });

    if (!expense) {
      throw new Error('Expense not found');
    }

    console.log(`✅ Found expense: ${expense.description}`);
    return expense;
  } catch (error) {
    console.error('❌ Error fetching expense by ID:', error.message);
    console.error(error.stack);
    throw error;
  }
};

/**
 * Create a new expense
 * @param {Object} expenseData - Expense data
 * @param {string} userId - User ID
 * @returns {Promise<Object>} Created expense
 */
const createExpense = async (expenseData, userId) => {
  try {
    console.log('➕ Creating new expense for user:', userId);
    console.log('📝 Expense data:', JSON.stringify(expenseData, null, 2));

    // Validate required fields
    const requiredFields = ['amount', 'category', 'paymentMethod', 'date', 'description', 'type'];
    for (const field of requiredFields) {
      if (!expenseData[field]) {
        throw new Error(`Missing required field: ${field}`);
      }
    }

    // Validate amount
    if (typeof expenseData.amount !== 'number' || expenseData.amount <= 0) {
      throw new Error('Amount must be a positive number');
    }

    // Validate type
    if (!['income', 'expense'].includes(expenseData.type)) {
      throw new Error('Type must be either "income" or "expense"');
    }

    // Validate paymentMethod
    if (!['cash', 'card', 'upi', 'bank-transfer'].includes(expenseData.paymentMethod)) {
      throw new Error('Invalid payment method');
    }

    // Validate date
    const expenseDate = new Date(expenseData.date);
    if (isNaN(expenseDate.getTime())) {
      throw new Error('Invalid date format');
    }

    const expense = new Expense({
      ...expenseData,
      userId,
      date: expenseDate,
    });

    const savedExpense = await expense.save();
    console.log(`✅ Successfully created expense: ${savedExpense.description}`);
    return savedExpense;
  } catch (error) {
    console.error('❌ Error creating expense:', error.message);
    console.error(error.stack);
    throw error;
  }
};

/**
 * Update an existing expense
 * @param {string} expenseId - Expense ID
 * @param {Object} updateData - Data to update
 * @param {string} userId - User ID (for authorization)
 * @returns {Promise<Object>} Updated expense
 */
const updateExpense = async (expenseId, updateData, userId) => {
  try {
    console.log(`📝 Updating expense: ${expenseId} for user: ${userId}`);
    console.log('📝 Update data:', JSON.stringify(updateData, null, 2));

    if (!mongoose.Types.ObjectId.isValid(expenseId)) {
      throw new Error('Invalid expense ID format');
    }

    // Validate update data
    if (updateData.amount !== undefined) {
      if (typeof updateData.amount !== 'number' || updateData.amount <= 0) {
        throw new Error('Amount must be a positive number');
      }
    }

    if (updateData.type !== undefined) {
      if (!['income', 'expense'].includes(updateData.type)) {
        throw new Error('Type must be either "income" or "expense"');
      }
    }

    if (updateData.paymentMethod !== undefined) {
      if (!['cash', 'card', 'upi', 'bank-transfer'].includes(updateData.paymentMethod)) {
        throw new Error('Invalid payment method');
      }
    }

    if (updateData.date !== undefined) {
      const expenseDate = new Date(updateData.date);
      if (isNaN(expenseDate.getTime())) {
        throw new Error('Invalid date format');
      }
      updateData.date = expenseDate;
    }

    // Add updatedAt timestamp
    updateData.updatedAt = new Date();

    const updatedExpense = await Expense.findOneAndUpdate(
      { _id: expenseId, userId },
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedExpense) {
      throw new Error('Expense not found');
    }

    console.log(`✅ Successfully updated expense: ${updatedExpense.description}`);
    return updatedExpense;
  } catch (error) {
    console.error('❌ Error updating expense:', error.message);
    console.error(error.stack);
    throw error;
  }
};

/**
 * Delete an expense
 * @param {string} expenseId - Expense ID
 * @param {string} userId - User ID (for authorization)
 * @returns {Promise<Object>} Deleted expense
 */
const deleteExpense = async (expenseId, userId) => {
  try {
    console.log(`🗑️ Deleting expense: ${expenseId} for user: ${userId}`);

    if (!mongoose.Types.ObjectId.isValid(expenseId)) {
      throw new Error('Invalid expense ID format');
    }

    const deletedExpense = await Expense.findOneAndDelete({ _id: expenseId, userId });

    if (!deletedExpense) {
      throw new Error('Expense not found');
    }

    console.log(`✅ Successfully deleted expense: ${deletedExpense.description}`);
    return deletedExpense;
  } catch (error) {
    console.error('❌ Error deleting expense:', error.message);
    console.error(error.stack);
    throw error;
  }
};

/**
 * Get expense statistics for a user
 * @param {string} userId - User ID
 * @param {Object} filters - Optional filters (dateFrom, dateTo)
 * @returns {Promise<Object>} Expense statistics
 */
const getExpenseStats = async (userId, filters = {}) => {
  try {
    console.log(`📊 Computing expense statistics for user: ${userId}`);

    // Build match stage for aggregation
    const matchStage = { userId: new mongoose.Types.ObjectId(userId) };

    if (filters.dateFrom || filters.dateTo) {
      matchStage.date = {};
      if (filters.dateFrom) {
        matchStage.date.$gte = new Date(filters.dateFrom);
      }
      if (filters.dateTo) {
        matchStage.date.$lte = new Date(filters.dateTo);
      }
    }

    const stats = await Expense.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        }
      }
    ]);

    // Initialize result object
    const result = {
      totalIncome: 0,
      totalExpenses: 0,
      netCashFlow: 0,
      incomeCount: 0,
      expenseCount: 0,
    };

    // Process aggregation results
    stats.forEach(stat => {
      if (stat._id === 'income') {
        result.totalIncome = stat.total;
        result.incomeCount = stat.count;
      } else if (stat._id === 'expense') {
        result.totalExpenses = stat.total;
        result.expenseCount = stat.count;
      }
    });

    result.netCashFlow = result.totalIncome - result.totalExpenses;

    console.log(`✅ Generated expense statistics:`, result);
    return result;
  } catch (error) {
    console.error('❌ Error computing expense statistics:', error.message);
    console.error(error.stack);
    throw new Error('Failed to compute expense statistics');
  }
};

module.exports = {
  getExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense,
  getExpenseStats,
};