#!/usr/bin/env node

// Load environment variables
require("dotenv").config();

const mongoose = require("mongoose");
const { connectDB } = require("../config/database");
const AccountService = require("../services/accountService");
const User = require("../models/User");

async function seedAccounts() {
  try {
    console.log("🌱 Starting account seeding process...");

    // Connect to database
    await connectDB();
    console.log("✅ Database connection established");

    // Get all users
    const users = await User.find({});
    console.log(`📊 Found ${users.length} users in the database`);

    if (users.length === 0) {
      console.log("⚠️  No users found. Please create some users first.");
      process.exit(0);
    }

    let totalAccountsCreated = 0;

    // Create default accounts for each user
    for (const user of users) {
      console.log(`\n👤 Processing user: ${user.email} (ID: ${user._id})`);

      try {
        // Check if user already has accounts
        const existingAccounts = await AccountService.getUserAccounts(user._id);

        if (existingAccounts.length > 0) {
          console.log(`   ℹ️  User already has ${existingAccounts.length} accounts. Skipping...`);
          continue;
        }

        // Create default accounts
        const createdAccounts = await AccountService.createDefaultAccounts(user._id);
        totalAccountsCreated += createdAccounts.length;

        console.log(`   ✅ Created ${createdAccounts.length} default accounts for user ${user.email}`);

        // Log created account structure
        console.log("   📋 Created accounts:");
        createdAccounts.forEach(account => {
          const indent = account.parentAccount ? "      " : "   ";
          console.log(`${indent}• ${account.code} - ${account.name} (${account.type})`);
        });

      } catch (error) {
        console.error(`   ❌ Error creating accounts for user ${user.email}:`, error.message);
      }
    }

    console.log(`\n🎉 Account seeding completed!`);
    console.log(`📈 Total accounts created: ${totalAccountsCreated}`);
    console.log(`👥 Users processed: ${users.length}`);

  } catch (error) {
    console.error("💥 Fatal error during seeding:", error.message);
    console.error(error.stack);
    process.exit(1);
  } finally {
    // Close database connection
    await mongoose.connection.close();
    console.log("🔌 Database connection closed");
    process.exit(0);
  }
}

// Handle script execution
if (require.main === module) {
  console.log("🚀 Account Seeding Script");
  console.log("========================");

  seedAccounts().catch((error) => {
    console.error("💥 Unhandled error:", error);
    process.exit(1);
  });
}

module.exports = { seedAccounts };