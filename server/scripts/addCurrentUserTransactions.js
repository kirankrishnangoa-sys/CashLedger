const mongoose = require('mongoose');
require('dotenv').config();

const User = require('../models/User');
const Account = require('../models/Account');
const Expense = require('../models/Expense');
const AccountService = require('../services/accountService');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/CashLedger', {
      serverSelectionTimeoutMS: 5000,
    });
    console.log('MongoDB Connected');
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

const addTransactionsForCurrentUser = async () => {
  console.log('🧪 Adding Transactions for Current User...\n');

  // Use the user ID from the logs: 68cc326e782fa4646831be97
  const userId = '68cc326e782fa4646831be97';

  try {
    const user = await User.findById(userId);
    if (!user) {
      console.log('❌ Current user not found with ID:', userId);
      return;
    }

    console.log('👤 Found current user:', user.email);

    // Get accounts for the user
    const accounts = await Account.find({ userId: user._id, isActive: true });
    console.log('📁 Found', accounts.length, 'accounts');

    // Clear existing expenses for this user first
    await Expense.deleteMany({ userId: user._id });
    console.log('🧹 Cleared existing expenses');

    // Create sample expenses with counterparty information for the current user
    const sampleExpenses = [
      {
        amount: 150,
        category: 'Food & Dining',
        paymentMethod: 'card',
        date: new Date(),
        description: 'Lunch at restaurant',
        counterparty: 'Pizza Corner',
        type: 'expense',
        userId: user._id
      },
      {
        amount: 80,
        category: 'Transportation',
        paymentMethod: 'upi',
        date: new Date(Date.now() - 24 * 60 * 60 * 1000), // Yesterday
        description: 'Cab ride to office',
        counterparty: 'Uber',
        type: 'expense',
        userId: user._id
      },
      {
        amount: 200,
        category: 'Shopping',
        paymentMethod: 'cash',
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        description: 'Groceries from supermarket',
        counterparty: 'Big Bazaar',
        type: 'expense',
        userId: user._id
      },
      {
        amount: 50000,
        category: 'Salary',
        paymentMethod: 'bank-transfer',
        date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
        description: 'Monthly salary credit',
        counterparty: 'ABC Corporation',
        type: 'income',
        userId: user._id
      },
      {
        amount: 120,
        category: 'Entertainment',
        paymentMethod: 'card',
        date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
        description: 'Movie tickets',
        counterparty: 'PVR Cinemas',
        type: 'expense',
        userId: user._id
      },
      {
        amount: 2500,
        category: 'Utilities',
        paymentMethod: 'upi',
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        description: 'Electricity bill payment',
        counterparty: 'State Electricity Board',
        type: 'expense',
        userId: user._id
      },
      {
        amount: 1200,
        category: 'Healthcare',
        paymentMethod: 'card',
        date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000), // 6 days ago
        description: 'Doctor consultation',
        counterparty: 'Dr. Smith Clinic',
        type: 'expense',
        userId: user._id
      }
    ];

    console.log('\n💰 Creating sample expenses with counterparty information...');
    for (const expenseData of sampleExpenses) {
      try {
        const expense = new Expense(expenseData);
        await expense.save();
        console.log(`✅ Created expense: ${expense.description} - ${expense.counterparty} (₹${expense.amount})`);

        // Update corresponding account balance
        const account = accounts.find(acc => acc.name === expense.category);
        if (account) {
          if (expense.type === 'income') {
            account.balance += expense.amount;
          } else {
            account.balance += expense.amount; // For expense accounts, positive balance shows total expenses
          }
          await account.save();
          console.log(`  💰 Updated ${account.name} balance to ₹${account.balance}`);
        }
      } catch (error) {
        console.error('❌ Error creating expense:', error.message);
      }
    }

    // Update cash account balance based on cash flow
    const cashAccount = accounts.find(acc => acc.name === 'Cash');
    const bankAccount = accounts.find(acc => acc.name === 'Bank Account');

    if (cashAccount && bankAccount) {
      // Calculate net cash flow
      const totalIncome = sampleExpenses.filter(e => e.type === 'income').reduce((sum, e) => sum + e.amount, 0);
      const totalExpenses = sampleExpenses.filter(e => e.type === 'expense').reduce((sum, e) => sum + e.amount, 0);
      const netCashFlow = totalIncome - totalExpenses;

      // Split between cash and bank
      cashAccount.balance = Math.floor(netCashFlow * 0.2); // 20% in cash
      bankAccount.balance = Math.floor(netCashFlow * 0.8); // 80% in bank

      await cashAccount.save();
      await bankAccount.save();

      console.log(`💳 Updated Cash balance to ₹${cashAccount.balance}`);
      console.log(`🏦 Updated Bank Account balance to ₹${bankAccount.balance}`);
    }

    // Test the API
    console.log('\n🔍 Testing Account Hierarchy with Transactions API...');
    try {
      const hierarchyWithTransactions = await AccountService.getAccountHierarchyWithTransactions(user._id);
      console.log('✅ Account hierarchy with transactions retrieved successfully!');

      let transactionCount = 0;
      const countTransactions = (accounts) => {
        accounts.forEach(account => {
          if (account.transactions) {
            transactionCount += account.transactions.length;
          }
          if (account.children) {
            countTransactions(account.children);
          }
        });
      };

      countTransactions(hierarchyWithTransactions);
      console.log(`📊 Total transactions found across all accounts: ${transactionCount}`);

    } catch (error) {
      console.error('❌ Error testing API:', error.message);
      console.error(error.stack);
    }

    console.log('\n✅ Current user transaction data setup completed!');
  } catch (error) {
    console.error('❌ Error setting up transactions:', error.message);
    console.error(error.stack);
  }
};

const main = async () => {
  try {
    await connectDB();
    await addTransactionsForCurrentUser();
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    console.error(error.stack);
  } finally {
    await mongoose.disconnect();
    console.log('📴 Database disconnected');
  }
};

// Run the setup
main().catch(console.error);