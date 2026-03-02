// Centralized constants and enum-like values

const USER_ROLES = Object.freeze({
  ADMIN: 'admin',
  USER: 'user'
});

const MACHINE_STATUS = Object.freeze({
  AVAILABLE: 'available',
  BUSY: 'busy'
});

const DISH_STATUS = Object.freeze({
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
});

const AUTH_HEADER_PREFIX = 'Bearer ';
const AUTH_TOKEN_PREFIX_LENGTH = AUTH_HEADER_PREFIX.length;

const ERROR_RESULT_CODES = Object.freeze({
  RECIPE_NOT_FOUND: 'recipe_not_found',
  MACHINE_NOT_FOUND: 'machine_not_found',
  MACHINE_BUSY: 'machine_busy',
  NOT_FOUND: 'not_found',
  TOO_LATE: 'too_late',
  NOT_IN_PROGRESS: 'not_in_progress'
});

const OTP_CONFIG = Object.freeze({
  EXPIRATION_MS: 5 * 60 * 1000,
  MIN_VALUE: 100000,
  MAX_VALUE: 999999
});

const DISH_CONFIG = Object.freeze({
  STEP_DURATION_SECONDS: 5,
  HALF_POINT_DIVISOR: 2
});

const ORDER_CONFIG = Object.freeze({
  INITIAL_STEP: 1
});

const DEFAULT_RECIPE_CONFIG = Object.freeze({
  DESCRIPTION: '',
  ENABLED: true,
  INGREDIENTS: [],
  STEPS: []
});

module.exports = {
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
};
