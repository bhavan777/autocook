const { v4: uuidv4 } = require('uuid');

// Hardcoded users with roles
const users = [
  {
    id: '1',
    username: 'admin',
    password: 'admin123',
    role: 'admin',
    profile: {
      name: 'Admin User',
      email: 'admin@autocook.local',
      phone: '+10000000001',
      address: 'Admin HQ'
    }
  },
  {
    id: '2',
    username: 'user',
    password: 'user123',
    role: 'user',
    profile: {
      name: 'Default User',
      email: 'user@autocook.local',
      phone: '+10000000002',
      address: 'User Home'
    }
  }
];

// In-memory storage for OTP reset tokens
let otpRequests = [];

// Active tokens storage
let tokens = [];

// Login - generate token
function login(username, password) {
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) return null;

  const token = uuidv4();
  const tokenData = {
    token,
    userId: user.id,
    username: user.username,
    role: user.role,
    createdAt: new Date().toISOString()
  };
  tokens.push(tokenData);

  return {
    token,
    user: {
      id: user.id,
      username: user.username,
      role: user.role
    }
  };
}

// Logout - remove token
function logout(token) {
  const index = tokens.findIndex(t => t.token === token);
  if (index === -1) return false;
  tokens.splice(index, 1);
  return true;
}

// Validate token and get user
function validateToken(token) {
  return tokens.find(t => t.token === token);
}

// Check if user has required role
function hasRole(tokenData, requiredRoles) {
  if (!tokenData) return false;
  return requiredRoles.includes(tokenData.role);
}

// Get user by username
function getUserByUsername(username) {
  return users.find(u => u.username === username);
}

// Get user by ID
function getUserById(userId) {
  return users.find(u => u.id === userId);
}

// Update user profile
function updateUserProfile(userId, profileUpdates) {
  const user = getUserById(userId);
  if (!user) return null;

  user.profile = {
    ...user.profile,
    ...profileUpdates
  };

  return user.profile;
}

// Create OTP request
function createOtpRequest(username) {
  const user = getUserByUsername(username);
  if (!user) return null;

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const otpRequest = {
    id: uuidv4(),
    userId: user.id,
    username: user.username,
    otp,
    expiresAt: Date.now() + 5 * 60 * 1000,
    createdAt: new Date().toISOString(),
    used: false
  };

  otpRequests.push(otpRequest);
  return otpRequest;
}

// Verify OTP request
function verifyOtp(username, otp) {
  const now = Date.now();
  const request = otpRequests.find(r => r.username === username && r.otp === otp && !r.used && r.expiresAt > now);
  if (!request) return null;

  request.used = true;
  request.usedAt = new Date().toISOString();

  return request;
}

// Reset password
function resetPassword(username, newPassword) {
  const user = getUserByUsername(username);
  if (!user) return null;

  user.password = newPassword;
  return user;
}

module.exports = {
  login,
  logout,
  validateToken,
  hasRole,
  getUserByUsername,
  getUserById,
  updateUserProfile,
  createOtpRequest,
  verifyOtp,
  resetPassword
};
