const { error } = require('../utils/response');

const permit = (...allowed) => (req, res, next) => {
  if (!req.user) return error(res, 'Unauthorized', [], 401);
  if (allowed.includes(req.user.role)) return next();
  return error(res, 'Forbidden: insufficient permissions', [], 403);
};

module.exports = { permit };
