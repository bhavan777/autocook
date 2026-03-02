// Centralized error mapping from service results to HTTP errors

const { createError } = require('./AppError');
const { ERROR_RESULT_CODES } = require('../config/constants');

// Map service error codes to AppError
const ERROR_MAP = {
  // Dish/Order errors
  [ERROR_RESULT_CODES.RECIPE_NOT_FOUND]: (result) => createError.recipeNotFound(),
  [ERROR_RESULT_CODES.MACHINE_NOT_FOUND]: (result) => createError.machineNotFound(),
  [ERROR_RESULT_CODES.MACHINE_BUSY]: (result) => createError.machineBusy(result.activeDish),
  [ERROR_RESULT_CODES.NOT_FOUND]: (result) => createError.dishNotFound(),
  [ERROR_RESULT_CODES.TOO_LATE]: (result) => createError.dishCancelTooLate(result.dish),
  [ERROR_RESULT_CODES.NOT_IN_PROGRESS]: (result) => createError.dishNotInProgress(result.dish)
};

// Throw appropriate error from service result
function throwServiceError(result) {
  const errorFn = ERROR_MAP[result.error];
  if (errorFn) {
    throw errorFn(result);
  }
  // Fallback for unknown errors
  throw createError.internal(`Unknown error: ${result.error}`);
}

// Check if result has error and throw if so
function checkServiceResult(result) {
  if (result && result.error) {
    throwServiceError(result);
  }
  return result;
}

// Handle dish operation errors (start dish, etc.)
function handleDishStartError(result) {
  if (!result || !result.error) return false;
  
  const errorFn = ERROR_MAP[result.error];
  if (errorFn) {
    throw errorFn(result);
  }
  return true;
}

// Handle dish cancellation errors
function handleDishCancelError(result) {
  if (!result || !result.error) return false;
  
  const errorFn = ERROR_MAP[result.error];
  if (errorFn) {
    throw errorFn(result);
  }
  return true;
}

module.exports = {
  ERROR_MAP,
  throwServiceError,
  checkServiceResult,
  handleDishStartError,
  handleDishCancelError
};
