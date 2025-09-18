#!/usr/bin/env node

// Load environment variables
require("dotenv").config();

const mongoose = require("mongoose");
const { connectDB } = require("../config/database");
const AccountService = require("../services/accountService");
const User = require("../models/User");
const Account = require("../models/Account");
const { generatePasswordHash } = require("../utils/password");

async function testAccountAPI() {
  try {
    console.log("🧪 Starting Account API test...");

    // Connect to database
    await connectDB();
    console.log("✅ Database connection established");

    // Create a test user or use existing one
    let testUser = await User.findOne({ email: "test@example.com" });
    if (!testUser) {
      const hashedPassword = await generatePasswordHash("testpassword123");
      testUser = new User({
        email: "test@example.com",
        password: hashedPassword
      });
      await testUser.save();
      console.log("👤 Created test user:", testUser.email);
    } else {
      console.log("👤 Using existing test user:", testUser.email);
    }

    console.log("\n🔍 Test 1: Creating default accounts");

    // Clean up existing accounts for test user
    await Account.deleteMany({ userId: testUser._id });
    console.log("🧹 Cleaned up existing accounts for test user");

    // Test creating default accounts
    const defaultAccounts = await AccountService.createDefaultAccounts(testUser._id);
    console.log(`✅ Created ${defaultAccounts.length} default accounts`);

    console.log("\n🔍 Test 2: Fetching all user accounts");
    const userAccounts = await AccountService.getUserAccounts(testUser._id);
    console.log(`✅ Fetched ${userAccounts.length} accounts`);

    console.log("\n🔍 Test 3: Getting account hierarchy");
    const hierarchy = await AccountService.getAccountHierarchy(testUser._id);
    console.log(`✅ Built account hierarchy with ${hierarchy.length} root accounts`);

    // Log hierarchy structure
    const logHierarchy = (accounts, indent = "") => {
      accounts.forEach(account => {
        console.log(`${indent}• ${account.code} - ${account.name} (${account.type}) - Balance: ${account.balance}`);
        if (account.children && account.children.length > 0) {
          logHierarchy(account.children, indent + "  ");
        }
      });
    };
    logHierarchy(hierarchy);

    console.log("\n🔍 Test 4: Getting accounts by type");
    const expenseAccounts = await AccountService.getAccountsByType(testUser._id, "EXPENSE");
    console.log(`✅ Found ${expenseAccounts.length} expense accounts`);

    const assetAccounts = await AccountService.getAccountsByType(testUser._id, "ASSET");
    console.log(`✅ Found ${assetAccounts.length} asset accounts`);

    console.log("\n🔍 Test 5: Creating a custom account");
    const customAccountData = {
      name: "Crypto Investments",
      code: "1103",
      type: "ASSET",
      description: "Cryptocurrency investments",
      parentAccount: assetAccounts.find(acc => acc.code === "1100")?._id // Current Assets
    };

    const customAccount = await AccountService.createAccount(testUser._id, customAccountData);
    console.log(`✅ Created custom account: ${customAccount.name} (${customAccount.code})`);

    console.log("\n🔍 Test 6: Updating account");
    const updatedAccount = await AccountService.updateAccount(testUser._id, customAccount._id, {
      name: "Digital Assets",
      description: "Digital asset investments including cryptocurrency"
    });
    console.log(`✅ Updated account name to: ${updatedAccount.name}`);

    console.log("\n🔍 Test 7: Getting account by ID");
    const accountById = await AccountService.getAccountById(testUser._id, customAccount._id);
    console.log(`✅ Fetched account by ID: ${accountById.name}`);

    console.log("\n🔍 Test 8: Testing balance update");
    const initialBalance = accountById.balance;
    await AccountService.updateAccountBalance(accountById._id, 1000);
    const updatedBalanceAccount = await AccountService.getAccountById(testUser._id, accountById._id);
    console.log(`✅ Balance updated from ${initialBalance} to ${updatedBalanceAccount.balance}`);

    console.log("\n🔍 Test 9: Deleting account");
    const deleteResult = await AccountService.deleteAccount(testUser._id, customAccount._id);
    console.log(`✅ Account deleted: ${deleteResult.message}`);

    console.log("\n🔍 Test 10: Trying to access deleted account");
    try {
      await AccountService.getAccountById(testUser._id, customAccount._id);
      console.log("❌ Should have failed to fetch deleted account");
    } catch (error) {
      console.log(`✅ Correctly failed to fetch deleted account: ${error.message}`);
    }

    console.log("\n🔍 Test 11: Error handling tests");

    // Test creating account with duplicate code
    try {
      await AccountService.createAccount(testUser._id, {
        name: "Duplicate Account",
        code: "1000", // This should already exist
        type: "ASSET"
      });
      console.log("❌ Should have failed to create account with duplicate code");
    } catch (error) {
      console.log(`✅ Correctly failed to create duplicate account: ${error.message}`);
    }

    // Test updating non-existent account
    try {
      const fakeId = new mongoose.Types.ObjectId();
      await AccountService.updateAccount(testUser._id, fakeId, { name: "Updated" });
      console.log("❌ Should have failed to update non-existent account");
    } catch (error) {
      console.log(`✅ Correctly failed to update non-existent account: ${error.message}`);
    }

    console.log("\n🎉 All Account API tests completed successfully!");

    // Final account count
    const finalAccounts = await AccountService.getUserAccounts(testUser._id);
    console.log(`📊 Final account count: ${finalAccounts.length}`);

  } catch (error) {
    console.error("💥 Test failed:", error.message);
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
  console.log("🚀 Account API Test Script");
  console.log("==========================");

  testAccountAPI().catch((error) => {
    console.error("💥 Unhandled error:", error);
    process.exit(1);
  });
}

module.exports = { testAccountAPI };