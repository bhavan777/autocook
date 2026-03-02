// User data management - handles user records only

const { USERS } = require('../config/seedData');

// In-memory storage for users
const users = [...USERS];

// Get user by username
function getUserByUsername(username) {
  return users.find(user => user.username === username);
}

// Get user by ID
function getUserById(userId) {
  return users.find(user => user.id === userId);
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

// Update user password
function updateUserPassword(username, newPassword) {
  const user = getUserByUsername(username);
  if (!user) return null;

  user.password = newPassword;
  return user;
}

module.exports = {
  getUserByUsername,
  getUserById,
  updateUserProfile,
  updateUserPassword
};
