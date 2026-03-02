// Utils module index - exports all utilities

const { AppError, createError } = require('./AppError');
const ERROR_CODES = require('./errorCodes');
const { 
  globalErrorHandler, 
  asyncHandler, 
  notFoundHandler, 
  formatErrorResponse 
} = require('./errorHandler');
const {
  requireField,
  requireFields,
  requireArray,
  requireDefined,
  validateRecipeCreate,
  validateRecipeToggle,
  validateVendingMachineCreate,
  validateOrderCreate,
  validateLogin,
  validatePasswordReset,
  REQUIRED_FIELDS
} = require('./validation');
const {
  successResponse,
  createdResponse,
  listResponse,
  messageResponse,
  loginResponse,
  logoutResponse,
  otpGeneratedResponse,
  passwordResetResponse,
  dishStartedResponse,
  orderCreatedResponse,
  profileUpdatedResponse,
  dishCancelledResponse
} = require('./response');
const {
  ERROR_MAP,
  throwServiceError,
  checkServiceResult,
  handleDishStartError,
  handleDishCancelError
} = require('./errorMapping');

module.exports = {
  // Error handling
  AppError,
  createError,
  ERROR_CODES,
  globalErrorHandler,
  asyncHandler,
  notFoundHandler,
  formatErrorResponse,
  
  // Validation
  requireField,
  requireFields,
  requireArray,
  requireDefined,
  validateRecipeCreate,
  validateRecipeToggle,
  validateVendingMachineCreate,
  validateOrderCreate,
  validateLogin,
  validatePasswordReset,
  REQUIRED_FIELDS,
  
  // Response helpers
  successResponse,
  createdResponse,
  listResponse,
  messageResponse,
  loginResponse,
  logoutResponse,
  otpGeneratedResponse,
  passwordResetResponse,
  dishStartedResponse,
  orderCreatedResponse,
  profileUpdatedResponse,
  dishCancelledResponse,
  
  // Error mapping
  ERROR_MAP,
  throwServiceError,
  checkServiceResult,
  handleDishStartError,
  handleDishCancelError
};
