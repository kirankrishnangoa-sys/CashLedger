// Load environment variables
require("dotenv").config();
const mongoose = require('mongoose');
const Expense = require('../models/Expense');
const User = require('../models/User');
const Category = require('../models/Category');
const { connectDB } = require('../config/database');

const seedExpenses = async () => {
  try {
    console.log('🌱 Starting expense seeding process...');

    // Connect to database
    await connectDB();

    // Find a user to associate expenses with
    const user = await User.findOne();
    if (!user) {
      console.log('⚠️ No users found. Please create a user first.');
      process.exit(1);
    }

    console.log(`👤 Found user: ${user.email}`);

    // Clear existing expenses for this user
    const deletedCount = await Expense.deleteMany({ userId: user._id });
    console.log(`🗑️ Cleared ${deletedCount.deletedCount} existing expenses for user`);

    // Seed sample expenses
    const sampleExpenses = [
      {
        amount: 2500,
        category: 'Groceries',
        paymentMethod: 'card',
        date: new Date('2024-01-15'),
        description: 'Weekly grocery shopping at supermarket',
        counterparty: 'Walmart',
        type: 'expense',
        userId: user._id
      },
      {
        amount: 50000,
        category: 'Salary',
        paymentMethod: 'bank-transfer',
        date: new Date('2024-01-01'),
        description: 'Monthly salary payment',
        counterparty: 'ABC Company',
        type: 'income',
        userId: user._id
      },
      {
        amount: 800,
        category: 'Transportation',
        paymentMethod: 'upi',
        date: new Date('2024-01-14'),
        description: 'Uber ride to office meeting',
        counterparty: 'Uber',
        type: 'expense',
        userId: user._id
      },
      {
        amount: 1200,
        category: 'Food & Dining',
        paymentMethod: 'card',
        date: new Date('2024-01-13'),
        description: 'Dinner with colleagues at restaurant',
        counterparty: 'Restaurant XYZ',
        type: 'expense',
        userId: user._id
      },
      {
        amount: 5000,
        category: 'Freelancing',
        paymentMethod: 'bank-transfer',
        date: new Date('2024-01-10'),
        description: 'Web development project payment',
        counterparty: 'Client ABC',
        type: 'income',
        userId: user._id
      },
      {
        amount: 300,
        category: 'Entertainment',
        paymentMethod: 'cash',
        date: new Date('2024-01-12'),
        description: 'Movie tickets for weekend show',
        counterparty: 'Cinema Hall',
        type: 'expense',
        userId: user._id
      },
      {
        amount: 150,
        category: 'Utilities',
        paymentMethod: 'upi',
        date: new Date('2024-01-05'),
        description: 'Mobile phone bill payment',
        counterparty: 'Telecom Provider',
        type: 'expense',
        userId: user._id
      },
      {
        amount: 2000,
        category: 'Investment',
        paymentMethod: 'bank-transfer',
        date: new Date('2024-01-08'),
        description: 'Monthly SIP investment in mutual funds',
        counterparty: 'Mutual Fund Company',
        type: 'expense',
        userId: user._id
      },
      {
        amount: 1500,
        category: 'Healthcare',
        paymentMethod: 'card',
        date: new Date('2024-01-11'),
        description: 'Regular health checkup and medicines',
        counterparty: 'Hospital',
        type: 'expense',
        userId: user._id
      },
      {
        amount: 750,
        category: 'Shopping',
        paymentMethod: 'card',
        date: new Date('2024-01-09'),
        description: 'New clothing purchases online',
        counterparty: 'Online Store',
        type: 'expense',
        userId: user._id
      }
    ];

    // Insert expenses
    console.log('📝 Creating sample expenses...');
    const createdExpenses = await Expense.insertMany(sampleExpenses);
    console.log(`✅ Successfully created ${createdExpenses.length} expense entries`);

    // Display summary
    const totalIncome = await Expense.aggregate([
      { $match: { userId: user._id, type: 'income' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const totalExpenses = await Expense.aggregate([
      { $match: { userId: user._id, type: 'expense' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const incomeTotal = totalIncome.length > 0 ? totalIncome[0].total : 0;
    const expenseTotal = totalExpenses.length > 0 ? totalExpenses[0].total : 0;

    console.log('\n📊 Seed Data Summary:');
    console.log(`💰 Total Income: ₹${incomeTotal.toLocaleString()}`);
    console.log(`💸 Total Expenses: ₹${expenseTotal.toLocaleString()}`);
    console.log(`💵 Net Cash Flow: ₹${(incomeTotal - expenseTotal).toLocaleString()}`);

    console.log('\n✅ Expense seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding expenses:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
};

// Run the seeding script
seedExpenses();