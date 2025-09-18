const mongoose = require('mongoose');

const AccountSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Account name is required'],
    trim: true
  },
  code: {
    type: String,
    required: [true, 'Account code is required'],
    trim: true
  },
  type: {
    type: String,
    required: [true, 'Account type is required'],
    enum: ['ASSET', 'LIABILITY', 'EQUITY', 'INCOME', 'EXPENSE'],
    uppercase: true
  },
  parentAccount: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account',
    default: null
  },
  balance: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  description: {
    type: String,
    trim: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  isSystemAccount: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for better performance
AccountSchema.index({ userId: 1, type: 1 });
AccountSchema.index({ code: 1, userId: 1 }, { unique: true });
AccountSchema.index({ parentAccount: 1 });

// Virtual for child accounts
AccountSchema.virtual('childAccounts', {
  ref: 'Account',
  localField: '_id',
  foreignField: 'parentAccount'
});

// Ensure virtuals are included in JSON
AccountSchema.set('toJSON', { virtuals: true });
AccountSchema.set('toObject', { virtuals: true });

// Pre-save middleware to validate parent-child relationship
AccountSchema.pre('save', async function(next) {
  if (this.parentAccount && this.parentAccount.equals(this._id)) {
    return next(new Error('Account cannot be its own parent'));
  }

  if (this.parentAccount) {
    const parent = await this.constructor.findById(this.parentAccount);
    if (!parent) {
      return next(new Error('Parent account does not exist'));
    }

    if (!parent.userId.equals(this.userId)) {
      return next(new Error('Parent account must belong to the same user'));
    }
  }

  next();
});

// Static method to get account hierarchy
AccountSchema.statics.getAccountHierarchy = async function(userId) {
  const accounts = await this.find({ userId, isActive: true })
    .populate('childAccounts')
    .sort({ type: 1, code: 1 });

  // Build hierarchy tree
  const accountMap = {};
  const rootAccounts = [];

  accounts.forEach(account => {
    accountMap[account._id] = { ...account.toObject(), children: [] };
  });

  accounts.forEach(account => {
    if (account.parentAccount) {
      const parent = accountMap[account.parentAccount];
      if (parent) {
        parent.children.push(accountMap[account._id]);
      }
    } else {
      rootAccounts.push(accountMap[account._id]);
    }
  });

  return rootAccounts;
};

// Static method to get accounts by type
AccountSchema.statics.getAccountsByType = async function(userId, type) {
  return await this.find({ userId, type: type.toUpperCase(), isActive: true })
    .sort({ code: 1 });
};

// Static method to get account with transactions
AccountSchema.statics.getAccountWithTransactions = async function(userId, accountId) {
  const Expense = require('./Expense');

  // Get the account
  const account = await this.findOne({
    _id: accountId,
    userId,
    isActive: true
  }).populate('parentAccount', 'name code');

  if (!account) {
    throw new Error('Account not found');
  }

  // Get transactions that match this account's category
  // Map expenses based on category name matching account name
  const transactions = await Expense.find({
    userId,
    category: account.name
  }).sort({ date: -1 });

  return {
    ...account.toObject(),
    transactions
  };
};

// Static method to get account hierarchy with transaction details
AccountSchema.statics.getAccountHierarchyWithTransactions = async function(userId) {
  const Expense = require('./Expense');

  const accounts = await this.find({ userId, isActive: true })
    .populate('childAccounts')
    .sort({ type: 1, code: 1 });

  // Get all expenses for the user
  const expenses = await Expense.find({ userId }).sort({ date: -1 });

  // Create a map of expenses by category
  const expensesByCategory = {};
  expenses.forEach(expense => {
    if (!expensesByCategory[expense.category]) {
      expensesByCategory[expense.category] = [];
    }
    expensesByCategory[expense.category].push(expense);
  });

  // Build hierarchy tree with transaction details
  const accountMap = {};
  const rootAccounts = [];

  accounts.forEach(account => {
    const accountObj = {
      ...account.toObject(),
      children: [],
      transactions: expensesByCategory[account.name] || []
    };
    accountMap[account._id] = accountObj;
  });

  accounts.forEach(account => {
    if (account.parentAccount) {
      const parent = accountMap[account.parentAccount];
      if (parent) {
        parent.children.push(accountMap[account._id]);
      }
    } else {
      rootAccounts.push(accountMap[account._id]);
    }
  });

  return rootAccounts;
};

module.exports = mongoose.model('Account', AccountSchema);