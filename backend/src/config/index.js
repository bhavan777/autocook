// Config module index - exports all configuration

const {
  USER_ROLES,
  MACHINE_STATUS,
  DISH_STATUS,
  AUTH_HEADER_PREFIX,
  AUTH_TOKEN_PREFIX_LENGTH,
  ERROR_RESULT_CODES,
  OTP_CONFIG,
  DISH_CONFIG,
  ORDER_CONFIG,
  DEFAULT_RECIPE_CONFIG
} = require('./constants');

const { USER_MESSAGES } = require('./messages');

const { USERS, RECIPES, VENDING_MACHINES } = require('./seedData');

module.exports = {
  // Constants
  USER_ROLES,
  MACHINE_STATUS,
  DISH_STATUS,
  AUTH_HEADER_PREFIX,
  AUTH_TOKEN_PREFIX_LENGTH,
  ERROR_RESULT_CODES,
  OTP_CONFIG,
  DISH_CONFIG,
  ORDER_CONFIG,
  DEFAULT_RECIPE_CONFIG,
  
  // Messages
  USER_MESSAGES,
  
  // Seed data
  USERS,
  RECIPES,
  VENDING_MACHINES
};
