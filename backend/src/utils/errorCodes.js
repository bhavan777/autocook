// Centralized error codes for consistent error handling

const ERROR_CODES = Object.freeze({
  // Validation errors (400)
  VALIDATION_ERROR: {
    code: 'VALIDATION_ERROR',
    status: 400
  },
  MISSING_FIELD: {
    code: 'MISSING_FIELD',
    status: 400
  },
  INVALID_INPUT: {
    code: 'INVALID_INPUT',
    status: 400
  },

  // Authentication errors (401)
  AUTHENTICATION_ERROR: {
    code: 'AUTHENTICATION_ERROR',
    status: 401
  },
  INVALID_CREDENTIALS: {
    code: 'INVALID_CREDENTIALS',
    status: 401
  },
  INVALID_TOKEN: {
    code: 'INVALID_TOKEN',
    status: 401
  },
  TOKEN_EXPIRED: {
    code: 'TOKEN_EXPIRED',
    status: 401
  },
  INVALID_OTP: {
    code: 'INVALID_OTP',
    status: 401
  },

  // Authorization errors (403)
  AUTHORIZATION_ERROR: {
    code: 'AUTHORIZATION_ERROR',
    status: 403
  },
  INSUFFICIENT_PERMISSIONS: {
    code: 'INSUFFICIENT_PERMISSIONS',
    status: 403
  },
  ACCESS_DENIED: {
    code: 'ACCESS_DENIED',
    status: 403
  },

  // Not found errors (404)
  NOT_FOUND: {
    code: 'NOT_FOUND',
    status: 404
  },
  USER_NOT_FOUND: {
    code: 'USER_NOT_FOUND',
    status: 404
  },
  RECIPE_NOT_FOUND: {
    code: 'RECIPE_NOT_FOUND',
    status: 404
  },
  MACHINE_NOT_FOUND: {
    code: 'MACHINE_NOT_FOUND',
    status: 404
  },
  DISH_NOT_FOUND: {
    code: 'DISH_NOT_FOUND',
    status: 404
  },
  ORDER_NOT_FOUND: {
    code: 'ORDER_NOT_FOUND',
    status: 404
  },
  PROFILE_NOT_FOUND: {
    code: 'PROFILE_NOT_FOUND',
    status: 404
  },
  TOKEN_NOT_FOUND: {
    code: 'TOKEN_NOT_FOUND',
    status: 400
  },

  // Conflict errors (409)
  CONFLICT_ERROR: {
    code: 'CONFLICT_ERROR',
    status: 409
  },
  MACHINE_BUSY: {
    code: 'MACHINE_BUSY',
    status: 409
  },
  DISH_CANCEL_TOO_LATE: {
    code: 'DISH_CANCEL_TOO_LATE',
    status: 409
  },
  DISH_NOT_IN_PROGRESS: {
    code: 'DISH_NOT_IN_PROGRESS',
    status: 409
  },

  // Server errors (500)
  INTERNAL_ERROR: {
    code: 'INTERNAL_ERROR',
    status: 500
  },

  // Not found endpoint (404)
  ENDPOINT_NOT_FOUND: {
    code: 'ENDPOINT_NOT_FOUND',
    status: 404
  }
});

module.exports = ERROR_CODES;
