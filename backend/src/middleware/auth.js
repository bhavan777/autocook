const tokenStore = require('../data/tokens');
const { createError } = require('../utils/AppError');
const { AUTH_HEADER_PREFIX, AUTH_TOKEN_PREFIX_LENGTH } = require('../config/constants');

// Middleware to check authentication
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith(AUTH_HEADER_PREFIX)) {
    return next(createError.authenticationRequired());
  }

  const token = authHeader.substring(AUTH_TOKEN_PREFIX_LENGTH);
  const tokenData = tokenStore.getTokenByValue(token);

  if (!tokenData) {
    return next(createError.invalidToken());
  }

  req.user = tokenData;
  next();
}

// Middleware to check role
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(createError.authenticationRequired());
    }

    if (!roles.includes(req.user.role)) {
      return next(createError.insufficientPermissions());
    }

    next();
  };
}

module.exports = {
  authenticate,
  requireRole
};


