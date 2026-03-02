const express = require('express');
const router = express.Router();
const tokenStore = require('../data/tokens');
const userStore = require('../data/users');
const otpStore = require('../data/otp');
const { authenticate } = require('../middleware/auth');
const { AUTH_TOKEN_PREFIX_LENGTH } = require('../config/constants');
const { createError } = require('../utils/AppError');
const { asyncHandler } = require('../utils/errorHandler');
const { validateLogin, validatePasswordReset, requireField } = require('../utils/validation');
const { 
  loginResponse, 
  logoutResponse, 
  otpGeneratedResponse, 
  passwordResetResponse,
  successResponse 
} = require('../utils/response');

// POST /api/auth/login - Login and get token
router.post('/login', asyncHandler(async (req, res) => {
  const { username, password } = req.body;

  validateLogin(username, password);

  const result = tokenStore.createToken(username, password);
  if (!result) {
    throw createError.invalidCredentials();
  }

  loginResponse(res, result);
}));

// POST /api/auth/logout - Logout and invalidate token
router.post('/logout', authenticate, asyncHandler(async (req, res) => {
  const token = req.headers.authorization.substring(AUTH_TOKEN_PREFIX_LENGTH);
  const loggedOut = tokenStore.removeToken(token);

  if (!loggedOut) {
    throw createError.tokenNotFound();
  }

  logoutResponse(res);
}));

// GET /api/auth/me - Get current user info
router.get('/me', authenticate, asyncHandler(async (req, res) => {
  successResponse(res, {
    id: req.user.userId,
    username: req.user.username,
    role: req.user.role
  });
}));

// POST /api/auth/request-reset - Request OTP for password reset
router.post('/request-reset', asyncHandler(async (req, res) => {
  const { username } = req.body;

  requireField(username, 'Username');

  const otpRequest = otpStore.createOtpRequest(username);
  if (!otpRequest) {
    throw createError.userNotFound();
  }

  otpGeneratedResponse(res, otpRequest);
}));

// POST /api/auth/reset-password - Reset password with OTP
router.post('/reset-password', asyncHandler(async (req, res) => {
  const { username, otp, newPassword } = req.body;

  validatePasswordReset(username, otp, newPassword);

  const verifiedRequest = otpStore.verifyOtp(username, otp);
  if (!verifiedRequest) {
    throw createError.invalidOtp();
  }

  const updatedUser = userStore.updateUserPassword(username, newPassword);
  if (!updatedUser) {
    throw createError.userNotFound();
  }

  passwordResetResponse(res);
}));

module.exports = router;


