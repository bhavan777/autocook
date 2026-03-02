const ERROR_CODES = require('./errorCodes');
const { USER_MESSAGES } = require('../config/messages');

// Custom application error class
class AppError extends Error {
  constructor(errorCode, message, details = null) {
    super(message);
    this.errorCode = errorCode;
    this.status = ERROR_CODES[errorCode]?.status || 500;
    this.code = ERROR_CODES[errorCode]?.code || 'INTERNAL_ERROR';
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

// Factory functions to create common errors
const createError = {
  validation: (message, details = null) => 
    new AppError('VALIDATION_ERROR', message, details),
  
  missingField: (fieldName) => 
    new AppError('MISSING_FIELD', `${fieldName} is required`),
  
  invalidInput: (message, details = null) => 
    new AppError('INVALID_INPUT', message, details),
  
  invalidCredentials: () => 
    new AppError('INVALID_CREDENTIALS', USER_MESSAGES.INVALID_CREDENTIALS),
  
  invalidToken: () => 
    new AppError('INVALID_TOKEN', USER_MESSAGES.INVALID_TOKEN),
  
  authenticationRequired: () => 
    new AppError('AUTHENTICATION_ERROR', USER_MESSAGES.AUTH_HEADER_REQUIRED),
  
  insufficientPermissions: () => 
    new AppError('INSUFFICIENT_PERMISSIONS', USER_MESSAGES.INSUFFICIENT_PERMISSIONS),
  
  accessDenied: () => 
    new AppError('ACCESS_DENIED', USER_MESSAGES.ACCESS_DENIED),
  
  notFound: (resource = 'Resource') => 
    new AppError('NOT_FOUND', `${resource} not found`),
  
  userNotFound: () => 
    new AppError('USER_NOT_FOUND', USER_MESSAGES.USER_NOT_FOUND),
  
  recipeNotFound: () => 
    new AppError('RECIPE_NOT_FOUND', USER_MESSAGES.RECIPE_NOT_FOUND),
  
  machineNotFound: () => 
    new AppError('MACHINE_NOT_FOUND', USER_MESSAGES.MACHINE_NOT_FOUND),
  
  dishNotFound: () => 
    new AppError('DISH_NOT_FOUND', USER_MESSAGES.DISH_NOT_FOUND),
  
  orderNotFound: () => 
    new AppError('ORDER_NOT_FOUND', USER_MESSAGES.ORDER_NOT_FOUND),
  
  profileNotFound: () => 
    new AppError('PROFILE_NOT_FOUND', USER_MESSAGES.PROFILE_NOT_FOUND),
  
  tokenNotFound: () => 
    new AppError('TOKEN_NOT_FOUND', USER_MESSAGES.TOKEN_NOT_FOUND),
  
  machineBusy: (activeDish = null) => 
    new AppError('MACHINE_BUSY', USER_MESSAGES.MACHINE_BUSY, activeDish ? { activeDish } : null),
  
  dishCancelTooLate: (dish) => 
    new AppError('DISH_CANCEL_TOO_LATE', USER_MESSAGES.DISH_CANCEL_TOO_LATE, { dish }),
  
  dishNotInProgress: (dish) => 
    new AppError('DISH_NOT_IN_PROGRESS', USER_MESSAGES.DISH_NOT_IN_PROGRESS, { dish }),
  
  invalidOtp: () => 
    new AppError('INVALID_OTP', USER_MESSAGES.INVALID_OTP),
  
  endpointNotFound: () => 
    new AppError('ENDPOINT_NOT_FOUND', USER_MESSAGES.ENDPOINT_NOT_FOUND),
  
  internal: (message = USER_MESSAGES.INTERNAL_SERVER_ERROR) => 
    new AppError('INTERNAL_ERROR', message)
};

module.exports = {
  AppError,
  createError
};
