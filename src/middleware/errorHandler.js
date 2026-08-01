const { HTTP_STATUS } = require('../config/constants');

function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({ error: message });
}

module.exports = errorHandler;
