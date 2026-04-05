const { error } = require('../utils/response');

function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';
  return error(res, message, [], status);
}

module.exports = errorHandler;
