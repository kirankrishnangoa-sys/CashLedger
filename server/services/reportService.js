const Expense = require('../models/Expense');
const Account = require('../models/Account');

/**
 * Service for generating financial reports and analytics
 */
class ReportService {
  /**
   * Get comprehensive financial report for a date range
   * @param {String} userId - User ID
   * @param {Object} options - Filter options
   * @param {Date} options.dateFrom - Start date (optional)
   * @param {Date} options.dateTo - End date (optional)
   * @returns {Object} Financial report with analytics
   */
  static async getFinancialReport(userId, options = {}) {
    console.log(`Generating financial report for user: ${userId}`, options);

    try {
      const { dateFrom, dateTo } = options;

      // Build date filter
      const dateFilter = {};
      if (dateFrom || dateTo) {
        dateFilter.date = {};
        if (dateFrom) dateFilter.date.$gte = new Date(dateFrom);
        if (dateTo) dateFilter.date.$lte = new Date(dateTo);
      }

      // Base query filter
      const baseFilter = { userId, ...dateFilter };

      console.log('Fetching expense data with filter:', JSON.stringify(baseFilter));

      // Get all expenses in date range
      const expenses = await Expense.find(baseFilter).sort({ date: -1 });
      console.log(`Found ${expenses.length} transactions for report generation`);

      // Calculate basic totals
      const totals = expenses.reduce((acc, expense) => {
        if (expense.type === 'income') {
          acc.totalIncome += expense.amount;
        } else {
          acc.totalExpenses += expense.amount;
        }
        return acc;
      }, { totalIncome: 0, totalExpenses: 0 });

      const netCashFlow = totals.totalIncome - totals.totalExpenses;

      // Generate category breakdown (expenses only)
      const categoryData = await this.getCategoryBreakdown(userId, dateFilter);

      // Generate monthly trends
      const monthlyTrends = await this.getMonthlyTrends(userId, dateFrom, dateTo);

      // Generate payment method analytics
      const paymentMethodStats = await this.getPaymentMethodStats(userId, dateFilter);

      // Get account balances
      const accountBalances = await this.getAccountBalances(userId);

      const report = {
        totalIncome: totals.totalIncome,
        totalExpenses: totals.totalExpenses,
        netCashFlow,
        categoryBreakdown: categoryData,
        monthlyTrends,
        paymentMethodStats,
        accountBalances,
        dateRange: {
          from: dateFrom || null,
          to: dateTo || null
        },
        transactionCount: expenses.length
      };

      console.log('Successfully generated financial report with net cash flow:', netCashFlow);
      return report;

    } catch (error) {
      console.error('Error generating financial report:', error.message);
      console.error(error.stack);
      throw new Error('Failed to generate financial report');
    }
  }

  /**
   * Get category breakdown with amounts and percentages
   * @param {String} userId - User ID
   * @param {Object} dateFilter - Date filter object
   * @returns {Array} Category breakdown data
   */
  static async getCategoryBreakdown(userId, dateFilter = {}) {
    console.log('Generating category breakdown for user:', userId);

    try {
      const pipeline = [
        {
          $match: {
            userId: userId,
            type: 'expense', // Only expenses for category breakdown
            ...dateFilter
          }
        },
        {
          $group: {
            _id: '$category',
            amount: { $sum: '$amount' },
            count: { $sum: 1 }
          }
        },
        {
          $sort: { amount: -1 }
        }
      ];

      const categoryStats = await Expense.aggregate(pipeline);
      console.log(`Generated category breakdown for ${categoryStats.length} categories`);

      // Calculate total for percentage calculation
      const totalExpenses = categoryStats.reduce((sum, cat) => sum + cat.amount, 0);

      return categoryStats.map(cat => ({
        category: cat._id,
        amount: cat.amount,
        count: cat.count,
        percentage: totalExpenses > 0 ? (cat.amount / totalExpenses) * 100 : 0
      }));

    } catch (error) {
      console.error('Error generating category breakdown:', error.message);
      console.error(error.stack);
      throw new Error('Failed to generate category breakdown');
    }
  }

  /**
   * Get monthly income and expense trends
   * @param {String} userId - User ID
   * @param {Date} dateFrom - Start date
   * @param {Date} dateTo - End date
   * @returns {Array} Monthly trends data
   */
  static async getMonthlyTrends(userId, dateFrom, dateTo) {
    console.log('Generating monthly trends for user:', userId);

    try {
      // Default to last 6 months if no dates provided
      const endDate = dateTo ? new Date(dateTo) : new Date();
      const startDate = dateFrom ? new Date(dateFrom) : new Date(endDate.getFullYear(), endDate.getMonth() - 5, 1);

      const pipeline = [
        {
          $match: {
            userId: userId,
            date: {
              $gte: startDate,
              $lte: endDate
            }
          }
        },
        {
          $group: {
            _id: {
              year: { $year: '$date' },
              month: { $month: '$date' },
              type: '$type'
            },
            amount: { $sum: '$amount' }
          }
        },
        {
          $sort: { '_id.year': 1, '_id.month': 1 }
        }
      ];

      const monthlyStats = await Expense.aggregate(pipeline);
      console.log(`Generated monthly trends with ${monthlyStats.length} data points`);

      // Transform data into monthly trends format
      const trendsMap = {};
      monthlyStats.forEach(stat => {
        const monthKey = `${stat._id.year}-${stat._id.month.toString().padStart(2, '0')}`;
        if (!trendsMap[monthKey]) {
          trendsMap[monthKey] = {
            month: new Date(stat._id.year, stat._id.month - 1).toLocaleDateString('en-US', { month: 'short' }),
            year: stat._id.year,
            income: 0,
            expenses: 0
          };
        }

        if (stat._id.type === 'income') {
          trendsMap[monthKey].income = stat.amount;
        } else {
          trendsMap[monthKey].expenses = stat.amount;
        }
      });

      return Object.values(trendsMap).sort((a, b) => a.year - b.year);

    } catch (error) {
      console.error('Error generating monthly trends:', error.message);
      console.error(error.stack);
      throw new Error('Failed to generate monthly trends');
    }
  }

  /**
   * Get payment method usage statistics
   * @param {String} userId - User ID
   * @param {Object} dateFilter - Date filter object
   * @returns {Array} Payment method statistics
   */
  static async getPaymentMethodStats(userId, dateFilter = {}) {
    console.log('Generating payment method statistics for user:', userId);

    try {
      const pipeline = [
        {
          $match: {
            userId: userId,
            ...dateFilter
          }
        },
        {
          $group: {
            _id: '$paymentMethod',
            totalAmount: { $sum: '$amount' },
            count: { $sum: 1 },
            avgAmount: { $avg: '$amount' }
          }
        },
        {
          $sort: { totalAmount: -1 }
        }
      ];

      const paymentStats = await Expense.aggregate(pipeline);
      console.log(`Generated payment method stats for ${paymentStats.length} payment methods`);

      // Calculate total for percentage
      const totalAmount = paymentStats.reduce((sum, stat) => sum + stat.totalAmount, 0);

      return paymentStats.map(stat => ({
        paymentMethod: stat._id,
        totalAmount: stat.totalAmount,
        count: stat.count,
        avgAmount: Math.round(stat.avgAmount * 100) / 100,
        percentage: totalAmount > 0 ? (stat.totalAmount / totalAmount) * 100 : 0
      }));

    } catch (error) {
      console.error('Error generating payment method statistics:', error.message);
      console.error(error.stack);
      throw new Error('Failed to generate payment method statistics');
    }
  }

  /**
   * Get current account balances
   * @param {String} userId - User ID
   * @returns {Array} Account balances by type
   */
  static async getAccountBalances(userId) {
    console.log('Fetching account balances for user:', userId);

    try {
      const accounts = await Account.find({ userId, isActive: true }).sort({ type: 1, code: 1 });
      console.log(`Found ${accounts.length} active accounts`);

      // Group accounts by type
      const balancesByType = accounts.reduce((acc, account) => {
        if (!acc[account.type]) {
          acc[account.type] = {
            type: account.type,
            totalBalance: 0,
            accountCount: 0,
            accounts: []
          };
        }

        acc[account.type].totalBalance += account.balance;
        acc[account.type].accountCount += 1;
        acc[account.type].accounts.push({
          _id: account._id,
          name: account.name,
          code: account.code,
          balance: account.balance,
          description: account.description
        });

        return acc;
      }, {});

      return Object.values(balancesByType);

    } catch (error) {
      console.error('Error fetching account balances:', error.message);
      console.error(error.stack);
      throw new Error('Failed to fetch account balances');
    }
  }

  /**
   * Get dashboard summary for today, week, and month
   * @param {String} userId - User ID
   * @returns {Object} Dashboard summary data
   */
  static async getDashboardSummary(userId) {
    console.log('Generating dashboard summary for user:', userId);

    try {
      const now = new Date();
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const weekStart = new Date(now.setDate(now.getDate() - now.getDay()));
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

      // Get today's data
      const todayData = await this.getPeriodSummary(userId, todayStart, new Date());

      // Get this week's data
      const weekData = await this.getPeriodSummary(userId, weekStart, new Date());

      // Get this month's data
      const monthData = await this.getPeriodSummary(userId, monthStart, new Date());

      const summary = {
        today: todayData,
        thisWeek: weekData,
        thisMonth: monthData,
        generatedAt: new Date().toISOString()
      };

      console.log('Successfully generated dashboard summary');
      return summary;

    } catch (error) {
      console.error('Error generating dashboard summary:', error.message);
      console.error(error.stack);
      throw new Error('Failed to generate dashboard summary');
    }
  }

  /**
   * Get summary data for a specific period
   * @param {String} userId - User ID
   * @param {Date} startDate - Period start date
   * @param {Date} endDate - Period end date
   * @returns {Object} Period summary
   */
  static async getPeriodSummary(userId, startDate, endDate) {
    try {
      const expenses = await Expense.find({
        userId,
        date: {
          $gte: startDate,
          $lte: endDate
        }
      });

      const summary = expenses.reduce((acc, expense) => {
        if (expense.type === 'income') {
          acc.income += expense.amount;
        } else {
          acc.expenses += expense.amount;
        }
        acc.transactionCount += 1;
        return acc;
      }, { income: 0, expenses: 0, transactionCount: 0 });

      summary.netCashFlow = summary.income - summary.expenses;

      return summary;

    } catch (error) {
      console.error('Error generating period summary:', error.message);
      console.error(error.stack);
      throw new Error('Failed to generate period summary');
    }
  }
}

module.exports = ReportService;