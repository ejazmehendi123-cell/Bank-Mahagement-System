const User = require('../models/User');
const { asyncHandler } = require('../middleware/errorMiddleware');

// @desc  Get profile
// @route GET /api/users/profile
const getProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

// @desc  Update profile
// @route PUT /api/users/profile
const updateProfile = asyncHandler(async (req, res) => {
  const { firstName, lastName, phone, address } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { firstName, lastName, phone, address },
    { new: true, runValidators: true }
  );
  res.json({ success: true, message: 'Profile updated.', user });
});

// @desc  Change password
// @route PUT /api/users/change-password
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!await user.matchPassword(currentPassword))
    return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
  if (newPassword.length < 8)
    return res.status(400).json({ success: false, message: 'New password must be at least 8 characters.' });

  user.password = newPassword;
  await user.save();
  res.json({ success: true, message: 'Password changed successfully.' });
});

module.exports = { getProfile, updateProfile, changePassword };
