const express = require('express');
const router = express.Router();
const expenseService = require('../services/expenseService');
const { requireUser } = require('./middlewares/auth');

// Description: Get all expenses with optional filters
// Endpoint: GET /api/expenses
// Request: { dateFrom?: string, dateTo?: string, category?: string, type?: 'income' | 'expense' }
// Response: { expenses: Expense[] }
router.get('/', requireUser(), async (req, res) => {
  try {
    const { dateFrom, dateTo, category, type } = req.query;

    // Validate type filter if provided
    if (type && !['income', 'expense'].includes(type)) {
      return res.status(400).json({
        error: 'Invalid type filter. Must be "income" or "expense"'
      });
    }

    // Build filters object
    const filters = {};
    if (dateFrom) filters.dateFrom = dateFrom;
    if (dateTo) filters.dateTo = dateTo;
    if (category) filters.category = category;
    if (type) filters.type = type;

    const expenses = await expenseService.getExpenses(req.user._id, filters);
    res.status(200).json({ expenses });
  } catch (error) {
    console.error('❌ Error in GET /api/expenses:', error.message);
    console.error(error.stack);
    res.status(500).json({ error: error.message });
  }
});

// Description: Get expense by ID
// Endpoint: GET /api/expenses/:id
// Request: {}
// Response: { expense: Expense }
router.get('/:id', requireUser(), async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ error: 'Expense ID is required' });
    }

    const expense = await expenseService.getExpenseById(id, req.user._id);
    res.status(200).json({ expense });
  } catch (error) {
    console.error('❌ Error in GET /api/expenses/:id:', error.message);
    console.error(error.stack);

    if (error.message === 'Expense not found' || error.message === 'Invalid expense ID format') {
      return res.status(404).json({ error: error.message });
    }

    res.status(500).json({ error: error.message });
  }
});

// Description: Create a new expense entry
// Endpoint: POST /api/expenses
// Request: { amount: number, category: string, paymentMethod: string, date: string, description: string, counterparty?: string, type: 'income' | 'expense' }
// Response: { expense: Expense, success: boolean, message: string }
router.post('/', requireUser(), async (req, res) => {
  try {
    const { amount, category, paymentMethod, date, description, counterparty, receiptImage, type } = req.body;

    // Validate required fields
    if (!amount || !category || !paymentMethod || !date || !description || !type) {
      return res.status(400).json({
        error: 'Missing required fields. Amount, category, paymentMethod, date, description, and type are required.'
      });
    }

    // Validate amount is a number
    if (isNaN(Number(amount))) {
      return res.status(400).json({
        error: 'Amount must be a valid number'
      });
    }

    // Validate type
    if (!['income', 'expense'].includes(type)) {
      return res.status(400).json({
        error: 'Type must be either "income" or "expense"'
      });
    }

    // Validate paymentMethod
    if (!['cash', 'card', 'upi', 'bank-transfer'].includes(paymentMethod)) {
      return res.status(400).json({
        error: 'Invalid payment method. Must be one of: cash, card, upi, bank-transfer'
      });
    }

    const expenseData = {
      amount: Number(amount),
      category: category.trim(),
      paymentMethod,
      date,
      description: description.trim(),
      type,
    };

    // Add optional fields if provided
    if (counterparty) expenseData.counterparty = counterparty.trim();
    if (receiptImage) expenseData.receiptImage = receiptImage.trim();

    const expense = await expenseService.createExpense(expenseData, req.user._id);
    res.status(201).json({
      expense,
      success: true,
      message: 'Expense created successfully'
    });
  } catch (error) {
    console.error('❌ Error in POST /api/expenses:', error.message);
    console.error(error.stack);
    res.status(400).json({ error: error.message });
  }
});

// Description: Update an existing expense
// Endpoint: PUT /api/expenses/:id
// Request: { amount?: number, category?: string, paymentMethod?: string, date?: string, description?: string, counterparty?: string }
// Response: { expense: Expense, success: boolean, message: string }
router.put('/:id', requireUser(), async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, category, paymentMethod, date, description, counterparty, receiptImage, type } = req.body;

    if (!id) {
      return res.status(400).json({ error: 'Expense ID is required' });
    }

    // Build update object with only provided fields
    const updateData = {};
    if (amount !== undefined) {
      if (isNaN(Number(amount))) {
        return res.status(400).json({ error: 'Amount must be a valid number' });
      }
      updateData.amount = Number(amount);
    }
    if (category !== undefined) updateData.category = category.trim();
    if (paymentMethod !== undefined) {
      if (!['cash', 'card', 'upi', 'bank-transfer'].includes(paymentMethod)) {
        return res.status(400).json({
          error: 'Invalid payment method. Must be one of: cash, card, upi, bank-transfer'
        });
      }
      updateData.paymentMethod = paymentMethod;
    }
    if (date !== undefined) updateData.date = date;
    if (description !== undefined) updateData.description = description.trim();
    if (counterparty !== undefined) updateData.counterparty = counterparty.trim();
    if (receiptImage !== undefined) updateData.receiptImage = receiptImage.trim();
    if (type !== undefined) {
      if (!['income', 'expense'].includes(type)) {
        return res.status(400).json({
          error: 'Type must be either "income" or "expense"'
        });
      }
      updateData.type = type;
    }

    // Check if there's anything to update
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        error: 'No valid fields provided for update'
      });
    }

    const expense = await expenseService.updateExpense(id, updateData, req.user._id);
    res.status(200).json({
      expense,
      success: true,
      message: 'Expense updated successfully'
    });
  } catch (error) {
    console.error('❌ Error in PUT /api/expenses/:id:', error.message);
    console.error(error.stack);

    if (error.message === 'Expense not found' || error.message === 'Invalid expense ID format') {
      return res.status(404).json({ error: error.message });
    }

    res.status(400).json({ error: error.message });
  }
});

// Description: Delete an expense
// Endpoint: DELETE /api/expenses/:id
// Request: {}
// Response: { success: boolean, message: string }
router.delete('/:id', requireUser(), async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ error: 'Expense ID is required' });
    }

    const deletedExpense = await expenseService.deleteExpense(id, req.user._id);
    res.status(200).json({
      success: true,
      message: 'Expense deleted successfully',
      expense: deletedExpense
    });
  } catch (error) {
    console.error('❌ Error in DELETE /api/expenses/:id:', error.message);
    console.error(error.stack);

    if (error.message === 'Expense not found' || error.message === 'Invalid expense ID format') {
      return res.status(404).json({ error: error.message });
    }

    res.status(400).json({ error: error.message });
  }
});

// Description: Get expense statistics
// Endpoint: GET /api/expenses/stats
// Request: { dateFrom?: string, dateTo?: string }
// Response: { stats: { totalIncome: number, totalExpenses: number, netCashFlow: number, incomeCount: number, expenseCount: number } }
router.get('/stats/summary', requireUser(), async (req, res) => {
  try {
    const { dateFrom, dateTo } = req.query;

    // Build filters object
    const filters = {};
    if (dateFrom) filters.dateFrom = dateFrom;
    if (dateTo) filters.dateTo = dateTo;

    const stats = await expenseService.getExpenseStats(req.user._id, filters);
    res.status(200).json({ stats });
  } catch (error) {
    console.error('❌ Error in GET /api/expenses/stats/summary:', error.message);
    console.error(error.stack);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;