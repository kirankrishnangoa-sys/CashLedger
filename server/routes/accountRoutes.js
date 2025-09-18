const express = require('express');
const router = express.Router();
const AccountService = require('../services/accountService');
const { requireUser } = require('./middlewares/auth');

// Description: Get all accounts for the authenticated user
// Endpoint: GET /api/accounts
// Request: {}
// Response: { accounts: Array<Account> }
router.get('/', requireUser(), async (req, res) => {
  try {
    console.log('GET /api/accounts - User:', req.user._id);

    const accounts = await AccountService.getUserAccounts(req.user._id);

    res.status(200).json({ accounts });
  } catch (error) {
    console.error('Error fetching accounts:', error.message, error.stack);
    res.status(500).json({ error: error.message });
  }
});

// Description: Get account hierarchy for the authenticated user
// Endpoint: GET /api/accounts/hierarchy
// Request: {}
// Response: { hierarchy: Array<Account> }
router.get('/hierarchy', requireUser(), async (req, res) => {
  try {
    console.log('GET /api/accounts/hierarchy - User:', req.user._id);

    const hierarchy = await AccountService.getAccountHierarchy(req.user._id);

    res.status(200).json({ hierarchy });
  } catch (error) {
    console.error('Error fetching account hierarchy:', error.message, error.stack);
    res.status(500).json({ error: error.message });
  }
});

// Description: Get account hierarchy with transaction details for the authenticated user
// Endpoint: GET /api/accounts/hierarchy/transactions
// Request: {}
// Response: { hierarchy: Array<Account & { transactions: Array<Expense> }> }
router.get('/hierarchy/transactions', requireUser(), async (req, res) => {
  try {
    console.log('GET /api/accounts/hierarchy/transactions - User:', req.user._id);

    const hierarchy = await AccountService.getAccountHierarchyWithTransactions(req.user._id);

    res.status(200).json({ hierarchy });
  } catch (error) {
    console.error('Error fetching account hierarchy with transactions:', error.message, error.stack);
    res.status(500).json({ error: error.message });
  }
});

// Description: Get a specific account with transaction details by ID
// Endpoint: GET /api/accounts/:id/transactions
// Request: { id: string }
// Response: { account: Account & { transactions: Array<Expense> } }
router.get('/:id/transactions', requireUser(), async (req, res) => {
  try {
    const { id } = req.params;
    console.log('GET /api/accounts/' + id + '/transactions - User:', req.user._id);

    const account = await AccountService.getAccountWithTransactions(req.user._id, id);

    res.status(200).json({ account });
  } catch (error) {
    console.error('Error fetching account with transactions:', error.message, error.stack);
    if (error.message === 'Account not found') {
      res.status(404).json({ error: error.message });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// Description: Get accounts by type
// Endpoint: GET /api/accounts/type/:type
// Request: { type: "ASSET" | "LIABILITY" | "EQUITY" | "INCOME" | "EXPENSE" }
// Response: { accounts: Array<Account> }
router.get('/type/:type', requireUser(), async (req, res) => {
  try {
    const { type } = req.params;
    console.log('GET /api/accounts/type/' + type + ' - User:', req.user._id);

    const validTypes = ['ASSET', 'LIABILITY', 'EQUITY', 'INCOME', 'EXPENSE'];
    if (!validTypes.includes(type.toUpperCase())) {
      return res.status(400).json({
        error: 'Invalid account type. Must be one of: ' + validTypes.join(', ')
      });
    }

    const accounts = await AccountService.getAccountsByType(req.user._id, type);

    res.status(200).json({ accounts });
  } catch (error) {
    console.error('Error fetching accounts by type:', error.message, error.stack);
    res.status(500).json({ error: error.message });
  }
});

// Description: Get a specific account by ID
// Endpoint: GET /api/accounts/:id
// Request: { id: string }
// Response: { account: Account }
router.get('/:id', requireUser(), async (req, res) => {
  try {
    const { id } = req.params;
    console.log('GET /api/accounts/' + id + ' - User:', req.user._id);

    const account = await AccountService.getAccountById(req.user._id, id);

    res.status(200).json({ account });
  } catch (error) {
    console.error('Error fetching account by ID:', error.message, error.stack);
    if (error.message === 'Account not found') {
      res.status(404).json({ error: error.message });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// Description: Create a new account
// Endpoint: POST /api/accounts
// Request: { name: string, code: string, type: string, parentAccount?: string, description?: string }
// Response: { account: Account, message: string }
router.post('/', requireUser(), async (req, res) => {
  try {
    console.log('POST /api/accounts - User:', req.user._id, 'Data:', req.body);

    const { name, code, type, parentAccount, description } = req.body;

    // Validation
    if (!name || !code || !type) {
      return res.status(400).json({
        error: 'Name, code, and type are required fields'
      });
    }

    const validTypes = ['ASSET', 'LIABILITY', 'EQUITY', 'INCOME', 'EXPENSE'];
    if (!validTypes.includes(type.toUpperCase())) {
      return res.status(400).json({
        error: 'Invalid account type. Must be one of: ' + validTypes.join(', ')
      });
    }

    const accountData = {
      name,
      code,
      type: type.toUpperCase(),
      description,
      parentAccount: parentAccount || null
    };

    const account = await AccountService.createAccount(req.user._id, accountData);

    res.status(201).json({
      account,
      message: 'Account created successfully'
    });
  } catch (error) {
    console.error('Error creating account:', error.message, error.stack);
    if (error.code === 11000) {
      res.status(400).json({ error: 'Account code already exists' });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// Description: Update an existing account
// Endpoint: PUT /api/accounts/:id
// Request: { name?: string, description?: string, isActive?: boolean }
// Response: { account: Account, message: string }
router.put('/:id', requireUser(), async (req, res) => {
  try {
    const { id } = req.params;
    console.log('PUT /api/accounts/' + id + ' - User:', req.user._id, 'Data:', req.body);

    const updateData = req.body;

    const account = await AccountService.updateAccount(req.user._id, id, updateData);

    res.status(200).json({
      account,
      message: 'Account updated successfully'
    });
  } catch (error) {
    console.error('Error updating account:', error.message, error.stack);
    if (error.message === 'Account not found') {
      res.status(404).json({ error: error.message });
    } else if (error.message === 'Cannot modify system account properties') {
      res.status(403).json({ error: error.message });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// Description: Delete an account (soft delete)
// Endpoint: DELETE /api/accounts/:id
// Request: { id: string }
// Response: { message: string }
router.delete('/:id', requireUser(), async (req, res) => {
  try {
    const { id } = req.params;
    console.log('DELETE /api/accounts/' + id + ' - User:', req.user._id);

    const result = await AccountService.deleteAccount(req.user._id, id);

    res.status(200).json(result);
  } catch (error) {
    console.error('Error deleting account:', error.message, error.stack);
    if (error.message === 'Account not found') {
      res.status(404).json({ error: error.message });
    } else if (error.message.includes('Cannot delete')) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// Description: Create default accounts for the authenticated user
// Endpoint: POST /api/accounts/setup-defaults
// Request: {}
// Response: { accounts: Array<Account>, message: string }
router.post('/setup-defaults', requireUser(), async (req, res) => {
  try {
    console.log('POST /api/accounts/setup-defaults - User:', req.user._id);

    const accounts = await AccountService.createDefaultAccounts(req.user._id);

    res.status(201).json({
      accounts,
      message: 'Default accounts created successfully'
    });
  } catch (error) {
    console.error('Error creating default accounts:', error.message, error.stack);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;