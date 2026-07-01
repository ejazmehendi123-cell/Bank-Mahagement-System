const { validationResult } = require('express-validator');
const User = require('../models/User');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwtUtils');
const { sendWelcomeEmail } = require('../utils/emailUtils');
const { asyncHandler } = require('../middleware/errorMiddleware');

// @desc  Register new user
// @route POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

  const { firstName, lastName, email, password, phone } = req.body;

  const existing = await User.findOne({ email });
  if (existing) return res.status(400).json({ success: false, message: 'Email already registered.' });

  const user = await User.create({ firstName, lastName, email, password, phone });

  const accessToken  = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);
  user.refreshToken  = refreshToken;
  user.lastLogin     = new Date();
  await user.save({ validateBeforeSave: false });

  // Fire-and-forget welcome email
  sendWelcomeEmail({ to: email, name: firstName }).catch(() => {});

  res.status(201).json({
    success: true,
    message: 'Registration successful.',
    accessToken,
    refreshToken,
    user: { id: user._id, firstName, lastName, email, phone },
  });
});

// @desc  Login user
// @route POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password +refreshToken');
  if (!user || !user.isActive)
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });

  const isMatch = await user.matchPassword(password);
  if (!isMatch)
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });

  const accessToken  = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);
  user.refreshToken  = refreshToken;
  user.lastLogin     = new Date();
  await user.save({ validateBeforeSave: false });

  res.json({
    success: true,
    message: 'Login successful.',
    accessToken,
    refreshToken,
    user: { id: user._id, firstName: user.firstName, lastName: user.lastName, email: user.email, phone: user.phone, lastLogin: user.lastLogin },
  });
});

// @desc  Refresh access token
// @route POST /api/auth/refresh
const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(401).json({ success: false, message: 'Refresh token required.' });

  const decoded = verifyRefreshToken(refreshToken);
  const user    = await User.findById(decoded.id).select('+refreshToken');

  if (!user || user.refreshToken !== refreshToken)
    return res.status(401).json({ success: false, message: 'Invalid refresh token.' });

  const newAccessToken  = generateAccessToken(user._id);
  const newRefreshToken = generateRefreshToken(user._id);
  user.refreshToken     = newRefreshToken;
  await user.save({ validateBeforeSave: false });

  res.json({ success: true, accessToken: newAccessToken, refreshToken: newRefreshToken });
});

// @desc  Logout user
// @route POST /api/auth/logout
const logout = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+refreshToken');
  if (user) { user.refreshToken = null; await user.save({ validateBeforeSave: false }); }
  res.json({ success: true, message: 'Logged out successfully.' });
});

// @desc  Get current logged-in user
// @route GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

module.exports = { register, login, refresh, logout, getMe };
