const Transaction = require('../models/Transaction');
const Account     = require('../models/Account');
const { asyncHandler } = require('../middleware/errorMiddleware');

// @desc  Get transaction history for user's accounts
// @route GET /api/transactions
const getTransactions = asyncHandler(async (req, res) => {
  const { type, startDate, endDate, category, page = 1, limit = 20, accountId } = req.query;

  // Get user's accounts
  const accountQuery = { user: req.user._id };
  if (accountId) accountQuery._id = accountId;
  const accounts = await Account.find(accountQuery).select('_id');
  const accountIds = accounts.map(a => a._id);

  // Build filter
  const filter = {
    $or: [{ fromAccount: { $in: accountIds } }, { toAccount: { $in: accountIds } }],
  };
  if (type)      filter.type     = type;
  if (category)  filter.category = category;
  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(startDate);
    if (endDate)   filter.createdAt.$lte = new Date(new Date(endDate).setHours(23, 59, 59, 999));
  }

  const total = await Transaction.countDocuments(filter);
  const transactions = await Transaction.find(filter)
    .populate('fromAccount', 'accountNumber accountType')
    .populate('toAccount',   'accountNumber accountType')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit))
    .lean();

  res.json({
    success: true,
    transactions,
    pagination: { total, page: Number(page), pages: Math.ceil(total / limit), limit: Number(limit) },
  });
});

// @desc  Get single transaction
// @route GET /api/transactions/:id
const getTransactionById = asyncHandler(async (req, res) => {
  const accounts = await Account.find({ user: req.user._id }).select('_id');
  const ids      = accounts.map(a => a._id);

  const txn = await Transaction.findOne({
    _id: req.params.id,
    $or: [{ fromAccount: { $in: ids } }, { toAccount: { $in: ids } }],
  })
    .populate('fromAccount', 'accountNumber accountType')
    .populate('toAccount',   'accountNumber accountType');

  if (!txn) return res.status(404).json({ success: false, message: 'Transaction not found.' });
  res.json({ success: true, transaction: txn });
});

module.exports = { getTransactions, getTransactionById };
