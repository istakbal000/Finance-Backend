const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { error } = require('../utils/response');

const auth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return error(res, 'Authorization token missing', [], 401);
  }

  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id).select('-password');
    if (!user) return error(res, 'User not found', [], 401);
    if (user.status !== 'active') return error(res, 'User is inactive', [], 403);
    req.user = user;
    next();
  } catch (err) {
    return error(res, 'Invalid or expired token', [], 401);
  }
};

module.exports = auth;
