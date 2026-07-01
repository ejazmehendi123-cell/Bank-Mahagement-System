const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const accountSchema = new mongoose.Schema(
  {
    user:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    accountNumber: { type: String, unique: true },
    accountType:   { type: String, enum: ['savings', 'checking', 'business'], default: 'savings' },
    balance:       { type: Number, default: 0, min: [0, 'Balance cannot be negative'] },
    currency:      { type: String, default: 'INR' },
    isActive:      { type: Boolean, default: true },
    pin:           { type: String, select: false }, // 4-digit transaction PIN (hashed)
    dailyLimit:    { type: Number, default: 50000 },
    monthlyLimit:  { type: Number, default: 200000 },
  },
  { timestamps: true }
);

// Auto-generate account number
accountSchema.pre('save', function (next) {
  if (!this.accountNumber) {
    const random = Math.floor(10000000 + Math.random() * 90000000);
    this.accountNumber = `BP${random}`;
  }
  next();
});

module.exports = mongoose.model('Account', accountSchema);
