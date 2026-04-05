const User = require('../models/User');
const { validationResult } = require('express-validator');
const { success, error } = require('../utils/response');

exports.list = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    return success(res, 'Users fetched', { users });
  } catch (err) {
    return error(res, 'Failed to fetch users', [], 500);
  }
};

exports.get = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return error(res, 'User not found', [], 404);
    return success(res, 'User fetched', { user });
  } catch (err) {
    return error(res, 'Failed to fetch user', [], 500);
  }
};

exports.update = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return error(res, 'Validation failed', errors.array(), 400);

  const { role, status } = req.body;
  try {
    const user = await User.findById(req.params.id);
    if (!user) return error(res, 'User not found', [], 404);
    if (role) user.role = role;
    if (status) user.status = status;
    await user.save();
    return success(res, 'User updated', { user: { id: user._id, name: user.name, email: user.email, role: user.role, status: user.status } });
  } catch (err) {
    return error(res, 'Failed to update user', [], 500);
  }
};

exports.remove = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return error(res, 'User not found', [], 404);
    return success(res, 'User deleted', {});
  } catch (err) {
    return error(res, 'Failed to delete user', [], 500);
  }
};
