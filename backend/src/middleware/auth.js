const authStore = require('../data/auth');

// Middleware to check authentication
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: 'Authorization header required'
    });
  }

  const token = authHeader.substring(7);
  const tokenData = authStore.validateToken(token);

  if (!tokenData) {
    return res.status(401).json({
      success: false,
      error: 'Invalid or expired token'
    });
  }

  req.user = tokenData;
  next();
}

// Middleware to check role
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: 'Insufficient permissions'
      });
    }

    next();
  };
}

module.exports = {
  authenticate,
  requireRole
};
