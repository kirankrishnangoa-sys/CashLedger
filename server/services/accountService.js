const Account = require('../models/Account');

class AccountService {
  // Create a new account
  static async createAccount(userId, accountData) {
    try {
      console.log('AccountService: Creating account for user:', userId);

      const account = new Account({
        ...accountData,
        userId
      });

      const savedAccount = await account.save();
      console.log('AccountService: Account created successfully:', savedAccount.code);

      return savedAccount;
    } catch (error) {
      console.error('AccountService: Error creating account:', error.message);
      throw error;
    }
  }

  // Get all accounts for a user
  static async getUserAccounts(userId) {
    try {
      console.log('AccountService: Fetching accounts for user:', userId);

      const accounts = await Account.find({ userId, isActive: true })
        .populate('parentAccount', 'name code')
        .sort({ type: 1, code: 1 });

      console.log('AccountService: Found', accounts.length, 'accounts');
      return accounts;
    } catch (error) {
      console.error('AccountService: Error fetching user accounts:', error.message);
      throw error;
    }
  }

  // Get account hierarchy for a user
  static async getAccountHierarchy(userId) {
    try {
      console.log('AccountService: Building account hierarchy for user:', userId);

      const hierarchy = await Account.getAccountHierarchy(userId);
      console.log('AccountService: Account hierarchy built successfully');

      return hierarchy;
    } catch (error) {
      console.error('AccountService: Error building account hierarchy:', error.message);
      throw error;
    }
  }

  // Get account hierarchy with transaction details
  static async getAccountHierarchyWithTransactions(userId) {
    try {
      console.log('AccountService: Building account hierarchy with transactions for user:', userId);

      const hierarchy = await Account.getAccountHierarchyWithTransactions(userId);
      console.log('AccountService: Account hierarchy with transactions built successfully');

      return hierarchy;
    } catch (error) {
      console.error('AccountService: Error building account hierarchy with transactions:', error.message);
      throw error;
    }
  }

  // Get account with transaction details
  static async getAccountWithTransactions(userId, accountId) {
    try {
      console.log('AccountService: Getting account with transactions for user:', userId, 'account:', accountId);

      const account = await Account.getAccountWithTransactions(userId, accountId);
      console.log('AccountService: Account with transactions retrieved successfully');

      return account;
    } catch (error) {
      console.error('AccountService: Error getting account with transactions:', error.message);
      throw error;
    }
  }

  // Get accounts by type
  static async getAccountsByType(userId, type) {
    try {
      console.log('AccountService: Fetching accounts by type:', type, 'for user:', userId);

      const accounts = await Account.getAccountsByType(userId, type);
      console.log('AccountService: Found', accounts.length, 'accounts of type:', type);

      return accounts;
    } catch (error) {
      console.error('AccountService: Error fetching accounts by type:', error.message);
      throw error;
    }
  }

  // Get account by ID
  static async getAccountById(userId, accountId) {
    try {
      console.log('AccountService: Fetching account by ID:', accountId);

      const account = await Account.findOne({
        _id: accountId,
        userId,
        isActive: true
      }).populate('parentAccount', 'name code');

      if (!account) {
        throw new Error('Account not found');
      }

      console.log('AccountService: Account found:', account.code);
      return account;
    } catch (error) {
      console.error('AccountService: Error fetching account by ID:', error.message);
      throw error;
    }
  }

  // Update account
  static async updateAccount(userId, accountId, updateData) {
    try {
      console.log('AccountService: Updating account:', accountId);

      const account = await Account.findOne({
        _id: accountId,
        userId,
        isActive: true
      });

      if (!account) {
        throw new Error('Account not found');
      }

      // Don't allow updating system accounts' core properties
      if (account.isSystemAccount) {
        const allowedUpdates = ['name', 'description', 'isActive'];
        const requestedUpdates = Object.keys(updateData);
        const hasInvalidUpdate = requestedUpdates.some(update => !allowedUpdates.includes(update));

        if (hasInvalidUpdate) {
          throw new Error('Cannot modify system account properties');
        }
      }

      Object.assign(account, updateData);
      const updatedAccount = await account.save();

      console.log('AccountService: Account updated successfully:', updatedAccount.code);
      return updatedAccount;
    } catch (error) {
      console.error('AccountService: Error updating account:', error.message);
      throw error;
    }
  }

  // Delete account (soft delete)
  static async deleteAccount(userId, accountId) {
    try {
      console.log('AccountService: Deleting account:', accountId);

      const account = await Account.findOne({
        _id: accountId,
        userId,
        isActive: true
      });

      if (!account) {
        throw new Error('Account not found');
      }

      if (account.isSystemAccount) {
        throw new Error('Cannot delete system accounts');
      }

      // Check if account has child accounts
      const childAccounts = await Account.find({
        parentAccount: accountId,
        isActive: true
      });

      if (childAccounts.length > 0) {
        throw new Error('Cannot delete account with child accounts');
      }

      account.isActive = false;
      await account.save();

      console.log('AccountService: Account deleted successfully:', account.code);
      return { message: 'Account deleted successfully' };
    } catch (error) {
      console.error('AccountService: Error deleting account:', error.message);
      throw error;
    }
  }

  // Create default account structure for new user
  static async createDefaultAccounts(userId) {
    try {
      console.log('AccountService: Creating default accounts for user:', userId);

      const defaultAccounts = [
        // Assets
        {
          name: 'Assets',
          code: '1000',
          type: 'ASSET',
          description: 'All assets',
          isSystemAccount: true
        },
        {
          name: 'Current Assets',
          code: '1100',
          type: 'ASSET',
          description: 'Current assets',
          parentCode: '1000',
          isSystemAccount: true
        },
        {
          name: 'Cash',
          code: '1101',
          type: 'ASSET',
          description: 'Cash on hand',
          parentCode: '1100',
          isSystemAccount: true
        },
        {
          name: 'Bank Account',
          code: '1102',
          type: 'ASSET',
          description: 'Bank account balance',
          parentCode: '1100',
          isSystemAccount: true
        },

        // Liabilities
        {
          name: 'Liabilities',
          code: '2000',
          type: 'LIABILITY',
          description: 'All liabilities',
          isSystemAccount: true
        },
        {
          name: 'Current Liabilities',
          code: '2100',
          type: 'LIABILITY',
          description: 'Current liabilities',
          parentCode: '2000',
          isSystemAccount: true
        },

        // Equity
        {
          name: 'Equity',
          code: '3000',
          type: 'EQUITY',
          description: 'Owner equity',
          isSystemAccount: true
        },
        {
          name: 'Opening Balance',
          code: '3001',
          type: 'EQUITY',
          description: 'Opening balance equity',
          parentCode: '3000',
          isSystemAccount: true
        },

        // Income
        {
          name: 'Income',
          code: '4000',
          type: 'INCOME',
          description: 'All income',
          isSystemAccount: true
        },
        {
          name: 'Salary',
          code: '4001',
          type: 'INCOME',
          description: 'Salary income',
          parentCode: '4000',
          isSystemAccount: true
        },
        {
          name: 'Other Income',
          code: '4999',
          type: 'INCOME',
          description: 'Other income sources',
          parentCode: '4000',
          isSystemAccount: true
        },

        // Expenses
        {
          name: 'Expenses',
          code: '5000',
          type: 'EXPENSE',
          description: 'All expenses',
          isSystemAccount: true
        },
        {
          name: 'Food & Dining',
          code: '5001',
          type: 'EXPENSE',
          description: 'Food and dining expenses',
          parentCode: '5000',
          isSystemAccount: true
        },
        {
          name: 'Transportation',
          code: '5002',
          type: 'EXPENSE',
          description: 'Transportation expenses',
          parentCode: '5000',
          isSystemAccount: true
        },
        {
          name: 'Shopping',
          code: '5003',
          type: 'EXPENSE',
          description: 'Shopping expenses',
          parentCode: '5000',
          isSystemAccount: true
        },
        {
          name: 'Entertainment',
          code: '5004',
          type: 'EXPENSE',
          description: 'Entertainment expenses',
          parentCode: '5000',
          isSystemAccount: true
        },
        {
          name: 'Utilities',
          code: '5005',
          type: 'EXPENSE',
          description: 'Utility bills',
          parentCode: '5000',
          isSystemAccount: true
        },
        {
          name: 'Healthcare',
          code: '5006',
          type: 'EXPENSE',
          description: 'Healthcare expenses',
          parentCode: '5000',
          isSystemAccount: true
        },
        {
          name: 'Other Expenses',
          code: '5999',
          type: 'EXPENSE',
          description: 'Other expenses',
          parentCode: '5000',
          isSystemAccount: true
        }
      ];

      const accountMap = {};
      const createdAccounts = [];

      // First pass: create accounts without parent relationships
      for (const accountData of defaultAccounts) {
        const { parentCode, ...accountInfo } = accountData;
        const account = await this.createAccount(userId, accountInfo);
        accountMap[accountData.code] = account;
        createdAccounts.push(account);
      }

      // Second pass: set parent relationships
      for (const accountData of defaultAccounts) {
        if (accountData.parentCode) {
          const account = accountMap[accountData.code];
          const parentAccount = accountMap[accountData.parentCode];

          if (account && parentAccount) {
            account.parentAccount = parentAccount._id;
            await account.save();
          }
        }
      }

      console.log('AccountService: Created', createdAccounts.length, 'default accounts for user:', userId);
      return createdAccounts;
    } catch (error) {
      console.error('AccountService: Error creating default accounts:', error.message);
      throw error;
    }
  }

  // Update account balance
  static async updateAccountBalance(accountId, amount) {
    try {
      console.log('AccountService: Updating account balance for account:', accountId, 'amount:', amount);

      const account = await Account.findById(accountId);
      if (!account) {
        throw new Error('Account not found');
      }

      account.balance += amount;
      await account.save();

      console.log('AccountService: Account balance updated. New balance:', account.balance);
      return account;
    } catch (error) {
      console.error('AccountService: Error updating account balance:', error.message);
      throw error;
    }
  }
}

module.exports = AccountService;