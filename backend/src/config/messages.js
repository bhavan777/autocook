// Centralized user-facing messages

const USER_MESSAGES = Object.freeze({
  INVALID_CREDENTIALS: 'Invalid username or password',
  INVALID_TOKEN: 'Invalid or expired token',
  AUTH_HEADER_REQUIRED: 'Authorization header required',
  INSUFFICIENT_PERMISSIONS: 'Insufficient permissions',
  ACCESS_DENIED: 'Access denied',
  USER_NOT_FOUND: 'User not found',
  RECIPE_NOT_FOUND: 'Recipe not found or not enabled',
  MACHINE_NOT_FOUND: 'Vending machine not found',
  DISH_NOT_FOUND: 'Dish not found',
  ORDER_NOT_FOUND: 'Order not found',
  PROFILE_NOT_FOUND: 'Profile not found',
  TOKEN_NOT_FOUND: 'Token not found',
  MACHINE_BUSY: 'Vending machine is busy with another dish',
  DISH_CANCEL_TOO_LATE: 'Dish cannot be cancelled after midpoint',
  DISH_NOT_IN_PROGRESS: 'Dish is not in progress',
  INVALID_OTP: 'Invalid or expired OTP',
  ENDPOINT_NOT_FOUND: 'Endpoint not found',
  INTERNAL_SERVER_ERROR: 'Internal server error',
  LOGIN_SUCCESS: 'Login successful',
  LOGOUT_SUCCESS: 'Logout successful',
  OTP_GENERATED: 'OTP generated successfully',
  PASSWORD_RESET_SUCCESS: 'Password reset successful',
  DISH_STARTED: 'Dish started successfully',
  ORDER_CREATED: 'Order created successfully',
  PROFILE_UPDATED: 'Profile updated successfully',
  DISH_CANCELLED: 'Dish cancelled successfully',
  
  // Admin messages
  RECIPE_CREATED: 'Recipe created successfully',
  RECIPE_UPDATED: 'Recipe updated successfully',
  RECIPE_DELETED: 'Recipe deleted successfully',
  MACHINE_CREATED: 'Vending machine created successfully',
  MACHINE_UPDATED: 'Vending machine updated successfully',
  MACHINE_DELETED: 'Vending machine deleted successfully'
});

module.exports = {
  USER_MESSAGES
};
