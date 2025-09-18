const express = require('express');
const router = express.Router();
const ReportService = require('../services/reportService');
const { requireUser } = require('./middlewares/auth');
const mongoose = require('mongoose');

// Description: Get comprehensive financial reports and analytics
// Endpoint: GET /api/reports
// Request: { dateFrom?: string, dateTo?: string }
// Response: { report: Object, success: boolean }
router.get('/', requireUser(), async (req, res) => {
  try {
    console.log(`GET /api/reports - User: ${req.user._id}`, req.query);

    const { dateFrom, dateTo } = req.query;

    // Validate date parameters if provided
    if (dateFrom && isNaN(Date.parse(dateFrom))) {
      return res.status(400).json({
        success: false,
        error: 'Invalid dateFrom parameter. Please provide a valid date string.'
      });
    }

    if (dateTo && isNaN(Date.parse(dateTo))) {
      return res.status(400).json({
        success: false,
        error: 'Invalid dateTo parameter. Please provide a valid date string.'
      });
    }

    const options = {};
    if (dateFrom) options.dateFrom = dateFrom;
    if (dateTo) options.dateTo = dateTo;

    const userId = new mongoose.Types.ObjectId(req.user._id);
    const report = await ReportService.getFinancialReport(userId, options);

    console.log(`Successfully generated financial report for user: ${req.user._id}`);

    res.status(200).json({
      success: true,
      report
    });

  } catch (error) {
    console.error(`Error in GET /api/reports: ${error.message}`);
    console.error(error.stack);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate financial report'
    });
  }
});

// Description: Get dashboard summary (today, week, month)
// Endpoint: GET /api/reports/dashboard
// Request: {}
// Response: { summary: Object, success: boolean }
router.get('/dashboard', requireUser(), async (req, res) => {
  try {
    console.log(`GET /api/reports/dashboard - User: ${req.user._id}`);

    const userId = new mongoose.Types.ObjectId(req.user._id);
    const summary = await ReportService.getDashboardSummary(userId);

    console.log(`Successfully generated dashboard summary for user: ${req.user._id}`);

    res.status(200).json({
      success: true,
      summary
    });

  } catch (error) {
    console.error(`Error in GET /api/reports/dashboard: ${error.message}`);
    console.error(error.stack);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate dashboard summary'
    });
  }
});

// Description: Get category breakdown analytics
// Endpoint: GET /api/reports/categories
// Request: { dateFrom?: string, dateTo?: string }
// Response: { categories: Array, success: boolean }
router.get('/categories', requireUser(), async (req, res) => {
  try {
    console.log(`GET /api/reports/categories - User: ${req.user._id}`, req.query);

    const { dateFrom, dateTo } = req.query;

    // Validate date parameters if provided
    if (dateFrom && isNaN(Date.parse(dateFrom))) {
      return res.status(400).json({
        success: false,
        error: 'Invalid dateFrom parameter. Please provide a valid date string.'
      });
    }

    if (dateTo && isNaN(Date.parse(dateTo))) {
      return res.status(400).json({
        success: false,
        error: 'Invalid dateTo parameter. Please provide a valid date string.'
      });
    }

    // Build date filter
    const dateFilter = {};
    if (dateFrom || dateTo) {
      dateFilter.date = {};
      if (dateFrom) dateFilter.date.$gte = new Date(dateFrom);
      if (dateTo) dateFilter.date.$lte = new Date(dateTo);
    }

    const userId = new mongoose.Types.ObjectId(req.user._id);
    const categories = await ReportService.getCategoryBreakdown(userId, dateFilter);

    console.log(`Successfully generated category breakdown for user: ${req.user._id}`);

    res.status(200).json({
      success: true,
      categories
    });

  } catch (error) {
    console.error(`Error in GET /api/reports/categories: ${error.message}`);
    console.error(error.stack);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate category breakdown'
    });
  }
});

// Description: Get monthly trends analytics
// Endpoint: GET /api/reports/trends
// Request: { dateFrom?: string, dateTo?: string }
// Response: { trends: Array, success: boolean }
router.get('/trends', requireUser(), async (req, res) => {
  try {
    console.log(`GET /api/reports/trends - User: ${req.user._id}`, req.query);

    const { dateFrom, dateTo } = req.query;

    // Validate date parameters if provided
    if (dateFrom && isNaN(Date.parse(dateFrom))) {
      return res.status(400).json({
        success: false,
        error: 'Invalid dateFrom parameter. Please provide a valid date string.'
      });
    }

    if (dateTo && isNaN(Date.parse(dateTo))) {
      return res.status(400).json({
        success: false,
        error: 'Invalid dateTo parameter. Please provide a valid date string.'
      });
    }

    const userId = new mongoose.Types.ObjectId(req.user._id);
    const trends = await ReportService.getMonthlyTrends(userId, dateFrom, dateTo);

    console.log(`Successfully generated monthly trends for user: ${req.user._id}`);

    res.status(200).json({
      success: true,
      trends
    });

  } catch (error) {
    console.error(`Error in GET /api/reports/trends: ${error.message}`);
    console.error(error.stack);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate monthly trends'
    });
  }
});

// Description: Get payment method usage statistics
// Endpoint: GET /api/reports/payment-methods
// Request: { dateFrom?: string, dateTo?: string }
// Response: { paymentMethods: Array, success: boolean }
router.get('/payment-methods', requireUser(), async (req, res) => {
  try {
    console.log(`GET /api/reports/payment-methods - User: ${req.user._id}`, req.query);

    const { dateFrom, dateTo } = req.query;

    // Validate date parameters if provided
    if (dateFrom && isNaN(Date.parse(dateFrom))) {
      return res.status(400).json({
        success: false,
        error: 'Invalid dateFrom parameter. Please provide a valid date string.'
      });
    }

    if (dateTo && isNaN(Date.parse(dateTo))) {
      return res.status(400).json({
        success: false,
        error: 'Invalid dateTo parameter. Please provide a valid date string.'
      });
    }

    // Build date filter
    const dateFilter = {};
    if (dateFrom || dateTo) {
      dateFilter.date = {};
      if (dateFrom) dateFilter.date.$gte = new Date(dateFrom);
      if (dateTo) dateFilter.date.$lte = new Date(dateTo);
    }

    const userId = new mongoose.Types.ObjectId(req.user._id);
    const paymentMethods = await ReportService.getPaymentMethodStats(userId, dateFilter);

    console.log(`Successfully generated payment method statistics for user: ${req.user._id}`);

    res.status(200).json({
      success: true,
      paymentMethods
    });

  } catch (error) {
    console.error(`Error in GET /api/reports/payment-methods: ${error.message}`);
    console.error(error.stack);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate payment method statistics'
    });
  }
});

// Description: Get account balances by type
// Endpoint: GET /api/reports/accounts
// Request: {}
// Response: { accounts: Array, success: boolean }
router.get('/accounts', requireUser(), async (req, res) => {
  try {
    console.log(`GET /api/reports/accounts - User: ${req.user._id}`);

    const userId = new mongoose.Types.ObjectId(req.user._id);
    const accounts = await ReportService.getAccountBalances(userId);

    console.log(`Successfully generated account balances for user: ${req.user._id}`);

    res.status(200).json({
      success: true,
      accounts
    });

  } catch (error) {
    console.error(`Error in GET /api/reports/accounts: ${error.message}`);
    console.error(error.stack);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate account balances'
    });
  }
});

module.exports = router;