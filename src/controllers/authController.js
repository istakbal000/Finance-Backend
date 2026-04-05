const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { validationResult } = require('express-validator');
const { success, error } = require('../utils/response');

function signToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET not set');
  }
  return jwt.sign({ id: user._id, role: user.role }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
}

exports.register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return error(res, 'Validation failed', errors.array(), 400);

  const { name, email, password, role } = req.body;
  try {
    const exists = await User.findOne({ email });
    if (exists) return error(res, 'Email already registered', [], 409);

    const user = new User({ name, email, password, role });
    await user.save();
    const token = signToken(user);
    return success(res, 'User registered', { user: { id: user._id, name: user.name, email: user.email, role: user.role }, token }, 201);
  } catch (err) {
    return error(res, 'Registration failed', [], 500);
  }
};

exports.login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return error(res, 'Validation failed', errors.array(), 400);

  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return error(res, 'Invalid credentials', [], 401);
    const match = await user.comparePassword(password);
    if (!match) return error(res, 'Invalid credentials', [], 401);
    if (user.status !== 'active') return error(res, 'User is inactive', [], 403);
    const token = signToken(user);
    return success(res, 'Login successful', { token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.error('authController.login error:', err);
    return error(res, 'Login failed', [], 500);
  }
};
