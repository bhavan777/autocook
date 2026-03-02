// Centralized response helpers for consistent API responses

const { USER_MESSAGES } = require('../config/messages');

// Success response helpers
function successResponse(res, data, options = {}) {
  const response = {
    success: true,
    ...options.message && { message: options.message },
    ...options.count !== undefined && { count: options.count },
    data
  };
  
  return res.status(options.status || 200).json(response);
}

function createdResponse(res, data, message) {
  return successResponse(res, data, { status: 201, message });
}

function listResponse(res, items) {
  return successResponse(res, items, { count: items.length });
}

function messageResponse(res, message, data = null) {
  const response = {
    success: true,
    message
  };
  
  if (data) {
    response.data = data;
  }
  
  return res.json(response);
}

// Specific response helpers
function loginResponse(res, data) {
  return successResponse(res, data, { message: USER_MESSAGES.LOGIN_SUCCESS });
}

function logoutResponse(res) {
  return messageResponse(res, USER_MESSAGES.LOGOUT_SUCCESS);
}

function otpGeneratedResponse(res, otpRequest) {
  return successResponse(res, {
    username: otpRequest.username,
    otp: otpRequest.otp,
    expiresAt: new Date(otpRequest.expiresAt).toISOString()
  }, { message: USER_MESSAGES.OTP_GENERATED });
}

function passwordResetResponse(res) {
  return messageResponse(res, USER_MESSAGES.PASSWORD_RESET_SUCCESS);
}

function dishStartedResponse(res, dish) {
  return createdResponse(res, dish, USER_MESSAGES.DISH_STARTED);
}

function orderCreatedResponse(res, order, dish) {
  return createdResponse(res, { order, dish }, USER_MESSAGES.ORDER_CREATED);
}

function profileUpdatedResponse(res, profile) {
  return successResponse(res, profile, { message: USER_MESSAGES.PROFILE_UPDATED });
}

function dishCancelledResponse(res, dish) {
  return successResponse(res, dish, { message: USER_MESSAGES.DISH_CANCELLED });
}

module.exports = {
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
};
