const { v4: uuidv4 } = require('uuid');
const userStore = require('./users');

// Token data management - handles session tokens only

// Active tokens storage
let tokens = [];

// Create token for user (login)
function createToken(username, password) {
  const user = userStore.getUserByUsername(username);
  if (!user || user.password !== password) return null;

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

// Remove token (logout)
function removeToken(token) {
  const index = tokens.findIndex(tokenData => tokenData.token === token);
  if (index === -1) return false;
  tokens.splice(index, 1);
  return true;
}

// Validate token and get token data
function getTokenByValue(token) {
  return tokens.find(tokenData => tokenData.token === token);
}

// Check if token has required role
function hasRole(tokenData, requiredRoles) {
  if (!tokenData) return false;
  return requiredRoles.includes(tokenData.role);
}

module.exports = {
  createToken,
  removeToken,
  getTokenByValue,
  hasRole
};
