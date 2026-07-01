const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: [true, 'First name is required'], trim: true, maxlength: 50 },
    lastName:  { type: String, required: [true, 'Last name is required'],  trim: true, maxlength: 50 },
    email:     { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true,
                 match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'] },
    password:  { type: String, required: [true, 'Password is required'], minlength: 8, select: false },
    phone:     { type: String, trim: true, match: [/^[0-9]{10}$/, 'Please enter a valid 10-digit phone number'] },
    address:   { type: String, trim: true, maxlength: 200 },
    avatar:    { type: String, default: '' },
    isActive:  { type: Boolean, default: true },
    lastLogin: { type: Date },
    refreshToken: { type: String, select: false },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare passwords
userSchema.methods.matchPassword = async function (entered) {
  return await bcrypt.compare(entered, this.password);
};

// Virtual: full name
userSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

module.exports = mongoose.model('User', userSchema);
