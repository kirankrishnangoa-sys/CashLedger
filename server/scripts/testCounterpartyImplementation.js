const mongoose = require('mongoose');
require('dotenv').config();

const User = require('../models/User');
const Account = require('../models/Account');
const Expense = require('../models/Expense');
const AccountService = require('../services/accountService');
const { generatePasswordHash } = require('../utils/password');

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

const testCounterpartyImplementation = async () => {
  console.log('🧪 Testing Counterparty Implementation...\n');

  // Find a test user or create one
  let user = await User.findOne({ email: { $regex: /test/i } });
  if (!user) {
    console.log('👤 No test user found. Creating one...');
    const hashedPassword = await generatePasswordHash('testpassword123');
    user = new User({
      email: 'test@example.com',
      password: hashedPassword
    });
    await user.save();
    console.log('✅ Created test user:', user.email);

    // Create default accounts for the user
    await AccountService.createDefaultAccounts(user._id);
    console.log('✅ Created default accounts for test user');
  }

  console.log('👤 Found test user:', user.email);

  // Get accounts for the user
  const accounts = await Account.find({ userId: user._id, isActive: true });
  console.log('📁 Found', accounts.length, 'accounts');

  // Create some sample expenses with counterparty information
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
    }
  ];

  console.log('\n💰 Creating sample expenses with counterparty information...');
  for (const expenseData of sampleExpenses) {
    try {
      const expense = new Expense(expenseData);
      await expense.save();
      console.log(`✅ Created expense: ${expense.description} - ${expense.counterparty} (₹${expense.amount})`);
    } catch (error) {
      console.error('❌ Error creating expense:', error.message);
    }
  }

  // Test the new API endpoints
  console.log('\n🔍 Testing Account Hierarchy with Transactions API...');
  try {
    const hierarchyWithTransactions = await AccountService.getAccountHierarchyWithTransactions(user._id);

    console.log('✅ Account hierarchy with transactions retrieved successfully!');
    console.log('\n📊 Summary of accounts with transactions:');

    const printAccountSummary = (accounts, level = 0) => {
      accounts.forEach(account => {
        const indent = '  '.repeat(level);
        const transactionCount = account.transactions ? account.transactions.length : 0;
        console.log(`${indent}${account.name} (${account.type}) - Balance: ₹${account.balance} - ${transactionCount} transactions`);

        if (account.transactions && account.transactions.length > 0) {
          console.log(`${indent}  Recent transactions:`);
          account.transactions.slice(0, 3).forEach(transaction => {
            const counterparty = transaction.counterparty ? ` from ${transaction.counterparty}` : '';
            console.log(`${indent}    • ${transaction.description}${counterparty} - ₹${transaction.amount} (${transaction.type})`);
          });
        }

        if (account.children && account.children.length > 0) {
          printAccountSummary(account.children, level + 1);
        }
      });
    };

    printAccountSummary(hierarchyWithTransactions);

    // Test individual account with transactions
    const foodDiningAccount = accounts.find(acc => acc.name === 'Food & Dining');
    if (foodDiningAccount) {
      console.log('\n🍽️ Testing individual account with transactions (Food & Dining)...');
      const accountWithTransactions = await AccountService.getAccountWithTransactions(user._id, foodDiningAccount._id);
      console.log('✅ Account with transactions retrieved successfully!');
      console.log(`Account: ${accountWithTransactions.name}`);
      console.log(`Transactions: ${accountWithTransactions.transactions ? accountWithTransactions.transactions.length : 0}`);

      if (accountWithTransactions.transactions) {
        accountWithTransactions.transactions.forEach(transaction => {
          const counterparty = transaction.counterparty ? ` from ${transaction.counterparty}` : '';
          console.log(`  • ${transaction.description}${counterparty} - ₹${transaction.amount}`);
        });
      }
    }

  } catch (error) {
    console.error('❌ Error testing API:', error.message);
    console.error(error.stack);
  }

  console.log('\n✅ Counterparty implementation test completed!');
};

const main = async () => {
  try {
    await connectDB();
    await testCounterpartyImplementation();
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error(error.stack);
  } finally {
    await mongoose.disconnect();
    console.log('📴 Database disconnected');
  }
};

// Run the test
main().catch(console.error);