// Centralized validation rules and helpers

const { createError } = require('./AppError');

// Field requirement validation
const REQUIRED_FIELDS = Object.freeze({
  // Auth
  USERNAME: 'Username',
  PASSWORD: 'Password',
  USERNAME_AND_PASSWORD: 'Username and password',
  OTP_AND_NEW_PASSWORD: 'Username, OTP, and new password',
  
  // Recipes
  RECIPE_NAME: 'Recipe name',
  RECIPE_ID: 'Recipe ID',
  
  // Vending Machines
  MACHINE_NAME: 'Vending machine name',
  MACHINE_ID: 'Machine ID',
  
  // Orders/Dishes
  ENABLED_STATUS: 'Enabled status'
});

// Validation helper functions
function requireField(value, fieldName) {
  if (!value) {
    throw createError.missingField(fieldName);
  }
}

function requireFields(fieldsObj) {
  Object.entries(fieldsObj).forEach(([value, fieldName]) => {
    if (!value) {
      throw createError.missingField(fieldName);
    }
  });
}

function requireArray(value, errorMessage) {
  if (!value || !Array.isArray(value) || value.length === 0) {
    throw createError.invalidInput(errorMessage);
  }
}

function requireDefined(value, fieldName) {
  if (value === undefined) {
    throw createError.missingField(fieldName);
  }
}

// Recipe validation
function validateRecipeCreate(name, ingredients, steps) {
  requireField(name, REQUIRED_FIELDS.RECIPE_NAME);
  requireArray(ingredients, 'At least one ingredient is required');
  requireArray(steps, 'At least one step is required');
}

function validateRecipeToggle(enabled) {
  requireDefined(enabled, REQUIRED_FIELDS.ENABLED_STATUS);
}

// Vending machine validation
function validateVendingMachineCreate(name) {
  requireField(name, REQUIRED_FIELDS.MACHINE_NAME);
}

// Order/Dish validation
function validateOrderCreate(recipeId, machineId) {
  requireField(recipeId, REQUIRED_FIELDS.RECIPE_ID);
  requireField(machineId, REQUIRED_FIELDS.MACHINE_ID);
}

// Auth validation
function validateLogin(username, password) {
  requireFields({
    [username]: REQUIRED_FIELDS.USERNAME_AND_PASSWORD,
    [password]: REQUIRED_FIELDS.USERNAME_AND_PASSWORD
  });
}

function validatePasswordReset(username, otp, newPassword) {
  requireFields({
    [username]: REQUIRED_FIELDS.OTP_AND_NEW_PASSWORD,
    [otp]: REQUIRED_FIELDS.OTP_AND_NEW_PASSWORD,
    [newPassword]: REQUIRED_FIELDS.OTP_AND_NEW_PASSWORD
  });
}

module.exports = {
  REQUIRED_FIELDS,
  requireField,
  requireFields,
  requireArray,
  requireDefined,
  validateRecipeCreate,
  validateRecipeToggle,
  validateVendingMachineCreate,
  validateOrderCreate,
  validateLogin,
  validatePasswordReset
};
