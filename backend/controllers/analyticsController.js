const Transaction = require('../models/Transaction');
const Account     = require('../models/Account');
const { asyncHandler } = require('../middleware/errorMiddleware');

// @desc  Monthly spending analytics (last 6 months)
// @route GET /api/analytics/monthly
const getMonthlyAnalytics = asyncHandler(async (req, res) => {
  const accounts   = await Account.find({ user: req.user._id }).select('_id');
  const accountIds = accounts.map(a => a._id);

  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const data = await Transaction.aggregate([
    {
      $match: {
        $or: [{ fromAccount: { $in: accountIds } }, { toAccount: { $in: accountIds } }],
        createdAt: { $gte: sixMonthsAgo },
        status: 'completed',
      },
    },
    {
      $group: {
        _id: {
          year:  { $year:  '$createdAt' },
          month: { $month: '$createdAt' },
          type:  '$type',
        },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  res.json({ success: true, data });
});

// @desc  Spending by category
// @route GET /api/analytics/categories
const getCategoryAnalytics = asyncHandler(async (req, res) => {
  const accounts   = await Account.find({ user: req.user._id }).select('_id');
  const accountIds = accounts.map(a => a._id);
  const { month, year } = req.query;

  const now    = new Date();
  const y      = Number(year)  || now.getFullYear();
  const m      = Number(month) || now.getMonth() + 1;
  const start  = new Date(y, m - 1, 1);
  const end    = new Date(y, m,     0, 23, 59, 59, 999);

  const data = await Transaction.aggregate([
    {
      $match: {
        fromAccount: { $in: accountIds },
        type: { $in: ['withdrawal', 'transfer'] },
        createdAt: { $gte: start, $lte: end },
        status: 'completed',
      },
    },
    {
      $group: {
        _id:   '$category',
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    { $sort: { total: -1 } },
  ]);

  res.json({ success: true, data, period: { month: m, year: y } });
});

// @desc  Dashboard summary
// @route GET /api/analytics/summary
const getSummary = asyncHandler(async (req, res) => {
  const accounts   = await Account.find({ user: req.user._id, isActive: true }).lean();
  const accountIds = accounts.map(a => a._id);
  const totalBalance = accounts.reduce((s, a) => s + a.balance, 0);

  const now   = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);

  const [monthlyIn, monthlyOut, recentTxns] = await Promise.all([
    Transaction.aggregate([
      { $match: { toAccount: { $in: accountIds }, type: 'deposit', createdAt: { $gte: start }, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
    Transaction.aggregate([
      { $match: { fromAccount: { $in: accountIds }, type: { $in: ['withdrawal', 'transfer'] }, createdAt: { $gte: start }, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
    Transaction.find({
      $or: [{ fromAccount: { $in: accountIds } }, { toAccount: { $in: accountIds } }],
    })
      .populate('fromAccount', 'accountNumber')
      .populate('toAccount',   'accountNumber')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
  ]);

  res.json({
    success: true,
    summary: {
      totalBalance,
      accountCount: accounts.length,
      monthlyInflow:  monthlyIn[0]?.total  || 0,
      monthlyOutflow: monthlyOut[0]?.total || 0,
      accounts,
      recentTransactions: recentTxns,
    },
  });
});

module.exports = { getMonthlyAnalytics, getCategoryAnalytics, getSummary };
