const Account    = require('../models/Account');
const Transaction = require('../models/Transaction');
const { asyncHandler } = require('../middleware/errorMiddleware');

// @desc  Create new bank account
// @route POST /api/accounts
const createAccount = asyncHandler(async (req, res) => {
  const { accountType } = req.body;
  const existing = await Account.findOne({ user: req.user._id, accountType, isActive: true });
  if (existing)
    return res.status(400).json({ success: false, message: `You already have an active ${accountType} account.` });

  const account = await Account.create({ user: req.user._id, accountType: accountType || 'savings' });
  res.status(201).json({ success: true, message: 'Account created successfully.', account });
});

// @desc  Get all accounts of logged-in user
// @route GET /api/accounts
const getMyAccounts = asyncHandler(async (req, res) => {
  const accounts = await Account.find({ user: req.user._id, isActive: true }).lean();
  const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);
  res.json({ success: true, accounts, totalBalance });
});

// @desc  Get single account by ID
// @route GET /api/accounts/:id
const getAccountById = asyncHandler(async (req, res) => {
  const account = await Account.findOne({ _id: req.params.id, user: req.user._id });
  if (!account) return res.status(404).json({ success: false, message: 'Account not found.' });
  res.json({ success: true, account });
});

// @desc  Deposit money
// @route POST /api/accounts/:id/deposit
const deposit = asyncHandler(async (req, res) => {
  const { amount, description, category } = req.body;
  if (!amount || amount <= 0)
    return res.status(400).json({ success: false, message: 'Amount must be greater than 0.' });
  if (amount > 1000000)
    return res.status(400).json({ success: false, message: 'Single deposit limit is ₹10,00,000.' });

  const account = await Account.findOne({ _id: req.params.id, user: req.user._id, isActive: true });
  if (!account) return res.status(404).json({ success: false, message: 'Account not found.' });

  account.balance += Number(amount);
  await account.save();

  const transaction = await Transaction.create({
    toAccount:   account._id,
    type:        'deposit',
    amount:      Number(amount),
    balanceAfter: account.balance,
    description: description || 'Cash deposit',
    category:    category    || 'other',
    status:      'completed',
  });

  res.json({ success: true, message: `₹${amount} deposited successfully.`, balance: account.balance, transaction });
});

// @desc  Withdraw money
// @route POST /api/accounts/:id/withdraw
const withdraw = asyncHandler(async (req, res) => {
  const { amount, description, category } = req.body;
  if (!amount || amount <= 0)
    return res.status(400).json({ success: false, message: 'Amount must be greater than 0.' });

  const account = await Account.findOne({ _id: req.params.id, user: req.user._id, isActive: true });
  if (!account) return res.status(404).json({ success: false, message: 'Account not found.' });

  if (account.balance < amount)
    return res.status(400).json({ success: false, message: 'Insufficient balance.' });
  if (amount > account.dailyLimit)
    return res.status(400).json({ success: false, message: `Daily withdrawal limit is ₹${account.dailyLimit}.` });

  account.balance -= Number(amount);
  await account.save();

  const transaction = await Transaction.create({
    fromAccount:  account._id,
    type:         'withdrawal',
    amount:       Number(amount),
    balanceAfter: account.balance,
    description:  description || 'Cash withdrawal',
    category:     category    || 'other',
    status:       'completed',
  });

  res.json({ success: true, message: `₹${amount} withdrawn successfully.`, balance: account.balance, transaction });
});

// @desc  Transfer money between accounts
// @route POST /api/accounts/transfer
const transfer = asyncHandler(async (req, res) => {
  const { fromAccountId, toAccountNumber, amount, description } = req.body;
  if (!amount || amount <= 0)
    return res.status(400).json({ success: false, message: 'Amount must be greater than 0.' });

  const fromAccount = await Account.findOne({ _id: fromAccountId, user: req.user._id, isActive: true });
  if (!fromAccount) return res.status(404).json({ success: false, message: 'Source account not found.' });

  const toAccount = await Account.findOne({ accountNumber: toAccountNumber, isActive: true });
  if (!toAccount) return res.status(404).json({ success: false, message: 'Destination account not found.' });

  if (fromAccount._id.equals(toAccount._id))
    return res.status(400).json({ success: false, message: 'Cannot transfer to the same account.' });

  if (fromAccount.balance < amount)
    return res.status(400).json({ success: false, message: 'Insufficient balance.' });

  // Atomic update
  fromAccount.balance -= Number(amount);
  toAccount.balance   += Number(amount);
  await fromAccount.save();
  await toAccount.save();

  const transaction = await Transaction.create({
    fromAccount:  fromAccount._id,
    toAccount:    toAccount._id,
    type:         'transfer',
    amount:       Number(amount),
    balanceAfter: fromAccount.balance,
    description:  description || `Transfer to ${toAccountNumber}`,
    category:     'transfer',
    status:       'completed',
    reference:    toAccountNumber,
  });

  res.json({
    success: true,
    message: `₹${amount} transferred to ${toAccountNumber}.`,
    balance: fromAccount.balance,
    transaction,
  });
});

module.exports = { createAccount, getMyAccounts, getAccountById, deposit, withdraw, transfer };
