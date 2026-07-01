const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    transactionId:   { type: String, unique: true },
    fromAccount:     { type: mongoose.Schema.Types.ObjectId, ref: 'Account' },
    toAccount:       { type: mongoose.Schema.Types.ObjectId, ref: 'Account' },
    type:            { type: String, enum: ['deposit', 'withdrawal', 'transfer', 'credit'], required: true },
    amount:          { type: Number, required: true, min: [1, 'Amount must be at least 1'] },
    balanceAfter:    { type: Number },  // snapshot of balance post-transaction
    description:     { type: String, trim: true, maxlength: 200 },
    status:          { type: String, enum: ['pending', 'completed', 'failed', 'reversed'], default: 'completed' },
    category:        { type: String, enum: ['food', 'transport', 'shopping', 'bills', 'salary', 'transfer', 'other'], default: 'other' },
    reference:       { type: String, trim: true },
    metadata:        { type: Object },
  },
  { timestamps: true }
);

// Auto-generate transaction ID
transactionSchema.pre('save', function (next) {
  if (!this.transactionId) {
    const ts   = Date.now().toString(36).toUpperCase();
    const rand = Math.random().toString(36).substr(2, 5).toUpperCase();
    this.transactionId = `TXN${ts}${rand}`;
  }
  next();
});

// Indexes for fast queries
transactionSchema.index({ fromAccount: 1, createdAt: -1 });
transactionSchema.index({ toAccount:   1, createdAt: -1 });
transactionSchema.index({ type: 1 });
transactionSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Transaction', transactionSchema);
