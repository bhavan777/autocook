const express = require('express');
const router = express.Router();
const authStore = require('../data/auth');
const { authenticate } = require('../middleware/auth');

// POST /api/auth/login - Login and get token
router.post('/login', (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        error: 'Username and password are required'
      });
    }

    const result = authStore.login(username, password);
    if (!result) {
      return res.status(401).json({
        success: false,
        error: 'Invalid username or password'
      });
    }

    res.json({
      success: true,
      message: 'Login successful',
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Login failed',
      message: error.message
    });
  }
});

// POST /api/auth/logout - Logout and invalidate token
router.post('/logout', authenticate, (req, res) => {
  try {
    const token = req.headers.authorization.substring(7);
    const loggedOut = authStore.logout(token);

    if (!loggedOut) {
      return res.status(400).json({
        success: false,
        error: 'Token not found'
      });
    }

    res.json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Logout failed',
      message: error.message
    });
  }
});

// GET /api/auth/me - Get current user info
router.get('/me', authenticate, (req, res) => {
  res.json({
    success: true,
    data: {
      id: req.user.userId,
      username: req.user.username,
      role: req.user.role
    }
  });
});

// POST /api/auth/request-reset - Request OTP for password reset
router.post('/request-reset', (req, res) => {
  try {
    const { username } = req.body;

    if (!username) {
      return res.status(400).json({
        success: false,
        error: 'Username is required'
      });
    }

    const otpRequest = authStore.createOtpRequest(username);
    if (!otpRequest) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'OTP generated successfully',
      data: {
        username: otpRequest.username,
        otp: otpRequest.otp,
        expiresAt: new Date(otpRequest.expiresAt).toISOString()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to generate OTP',
      message: error.message
    });
  }
});

// POST /api/auth/reset-password - Reset password with OTP
router.post('/reset-password', (req, res) => {
  try {
    const { username, otp, newPassword } = req.body;

    if (!username || !otp || !newPassword) {
      return res.status(400).json({
        success: false,
        error: 'Username, otp, and newPassword are required'
      });
    }

    const verifiedRequest = authStore.verifyOtp(username, otp);
    if (!verifiedRequest) {
      return res.status(401).json({
        success: false,
        error: 'Invalid or expired OTP'
      });
    }

    const updatedUser = authStore.resetPassword(username, newPassword);
    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'Password reset successful'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to reset password',
      message: error.message
    });
  }
});

module.exports = router;
