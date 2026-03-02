const { v4: uuidv4 } = require('uuid');
const userStore = require('./users');

// OTP data management - handles password reset OTPs only

// In-memory storage for OTP reset tokens
let otpRequests = [];

const { OTP_CONFIG } = require('../config/constants');

// OTP expiration time in milliseconds (5 minutes)
const { EXPIRATION_MS: OTP_EXPIRATION_MS, MIN_VALUE: OTP_MIN_VALUE, MAX_VALUE: OTP_MAX_VALUE } = OTP_CONFIG;

// Create OTP request for user
function createOtpRequest(username) {
  const user = userStore.getUserByUsername(username);
  if (!user) return null;

  const otpRange = OTP_MAX_VALUE - OTP_MIN_VALUE + 1;
  const otp = Math.floor(OTP_MIN_VALUE + Math.random() * otpRange).toString();
  const otpRequest = {
    id: uuidv4(),
    userId: user.id,
    username: user.username,
    otp,
    expiresAt: Date.now() + OTP_EXPIRATION_MS,
    createdAt: new Date().toISOString(),
    used: false
  };

  otpRequests.push(otpRequest);
  return otpRequest;
}

// Verify OTP and mark as used
function verifyOtp(username, otp) {
  const now = Date.now();
  const request = otpRequests.find(req =>
    req.username === username &&
    req.otp === otp &&
    !req.used &&
    req.expiresAt > now
  );
  if (!request) return null;

  request.used = true;
  request.usedAt = new Date().toISOString();

  return request;
}

module.exports = {
  createOtpRequest,
  verifyOtp
};
