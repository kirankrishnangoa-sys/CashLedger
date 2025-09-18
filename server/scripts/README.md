# Database Scripts Documentation

This directory contains utility scripts for database management, testing, and seeding for the CashLedger application.

## Available Scripts

### 1. Cleanup Script (`cleanup.js`)

**Purpose**: Clean up database collections and test data

**Usage**:
```bash
npm run cleanup <command> [arguments]
# OR
node scripts/cleanup.js <command> [arguments]
```

**Available Commands**:
- `all` - Clean up all data from all collections
- `users` - Clean up all users
- `expenses` - Clean up all expenses
- `accounts` - Clean up all accounts
- `categories` - Clean up all categories
- `user-data <userId>` - Clean up data for specific user ID
- `non-admin-users` - Clean up all non-admin users and their data
- `test-data` - Clean up test data (entries containing 'test')
- `help` - Show help message

**Examples**:
```bash
npm run cleanup all
npm run cleanup test-data
npm run cleanup user-data 507f1f77bcf86cd799439011
npm run cleanup non-admin-users
```

⚠️ **Warning**: These operations are irreversible. Make sure you have backups!

### 2. Admin Seeding Script (`seedAdmin.js`)

**Purpose**: Create admin user and populate database with default categories, accounts, and sample data

**Usage**:
```bash
npm run seed-admin
# OR
node scripts/seedAdmin.js
```

**What it does**:
- Creates/updates admin user with credentials:
  - Email: `admin@cashledger.com`
  - Password: `admin123!`
  - Role: `admin`
- Creates default income/expense categories
- Creates default account structure (Cash, Bank accounts, etc.)
- Adds sample transactions for demonstration

### 3. Comprehensive API Testing Script (`testAll.js`)

**Purpose**: Test all API endpoints systematically

**Usage**:
```bash
npm run test-api
# OR
node scripts/testAll.js
```

**What it tests**:
- Authentication endpoints (login, refresh)
- Category CRUD operations
- Account management
- Expense/Income transactions
- Report generation endpoints
- Automatic cleanup of test data

**Prerequisites**:
- Server must be running on `http://localhost:3000`
- Database must be accessible

### 4. Legacy Seed Script (`seed.js`)

**Purpose**: Basic seeding functionality (already exists)

**Usage**:
```bash
npm run seed
# OR
node scripts/seed.js
```

## Script Dependencies

All scripts require:
- Node.js environment variables (`.env` file configured)
- MongoDB connection (`DATABASE_URL` in `.env`)
- Proper server dependencies installed

## Development Workflow

### 1. Fresh Database Setup
```bash
# Clean all data
npm run cleanup all

# Seed admin user and default data
npm run seed-admin

# Test all APIs
npm run test-api
```

### 2. Clean Test Data Only
```bash
# Remove only test-related entries
npm run cleanup test-data
```

### 3. Reset User Data (Keep System Data)
```bash
# Remove all non-admin users and their data
npm run cleanup non-admin-users
```

## Error Handling

All scripts include comprehensive error handling:
- Database connection errors
- Validation errors
- Missing dependencies
- Cleanup failures

Errors are logged with full stack traces for debugging.

## Security Notes

- Admin credentials are hardcoded for development only
- Use environment variables for production passwords
- Scripts respect user data ownership (userId validation)
- Test data is automatically cleaned up after API tests

## Logging

All scripts provide detailed logging:
- 🧹 Database operations
- ✅ Success indicators
- ❌ Error messages
- 📊 Statistics and counts
- ⚠️ Warning messages

## Extending the Scripts

To add new cleanup operations:
1. Add new command case in `cleanup.js`
2. Implement cleanup function
3. Update help documentation
4. Test the new functionality

To add new test scenarios:
1. Add test functions in `testAll.js`
2. Include cleanup logic
3. Update authentication as needed
4. Test error scenarios