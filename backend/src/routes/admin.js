const express = require('express');
const router = express.Router();
const recipeStore = require('../data/recipes');
const vendingMachineStore = require('../data/vendingMachines');
const { authenticate, requireRole } = require('../middleware/auth');
const { createError } = require('../utils/AppError');
const { asyncHandler } = require('../utils/errorHandler');
const { validateRecipeCreate, validateRecipeToggle, validateVendingMachineCreate } = require('../utils/validation');
const { listResponse, successResponse, createdResponse, messageResponse } = require('../utils/response');
const { USER_ROLES } = require('../config/constants');
const { USER_MESSAGES } = require('../config/messages');

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(requireRole(USER_ROLES.ADMIN));

// GET /api/admin/recipes - List all available recipes
router.get('/recipes', asyncHandler(async (req, res) => {
  const recipes = recipeStore.getAllRecipes();
  listResponse(res, recipes);
}));

// GET /api/admin/recipes/:id - Get a single recipe by ID
router.get('/recipes/:id', asyncHandler(async (req, res) => {
  const recipe = recipeStore.getRecipeById(req.params.id);
  if (!recipe) {
    throw createError.notFound('Recipe');
  }
  successResponse(res, recipe);
}));

// POST /api/admin/recipes - Add a new recipe
router.post('/recipes', asyncHandler(async (req, res) => {
  const { name, description, ingredients, steps, enabled } = req.body;
  
  validateRecipeCreate(name, ingredients, steps);

  const newRecipe = recipeStore.createRecipe({
    name,
    description,
    ingredients,
    steps,
    enabled
  });

  createdResponse(res, newRecipe, USER_MESSAGES.RECIPE_CREATED);
}));

// PUT /api/admin/recipes/:id - Update an existing recipe
router.put('/recipes/:id', asyncHandler(async (req, res) => {
  const { name, description, ingredients, steps, enabled } = req.body;
  const updates = {};
  
  if (name) updates.name = name;
  if (description !== undefined) updates.description = description;
  if (ingredients) updates.ingredients = ingredients;
  if (steps) updates.steps = steps;
  if (enabled !== undefined) updates.enabled = enabled;

  const updatedRecipe = recipeStore.updateRecipe(req.params.id, updates);
  
  if (!updatedRecipe) {
    throw createError.notFound('Recipe');
  }

  successResponse(res, updatedRecipe, { message: USER_MESSAGES.RECIPE_UPDATED });
}));

// PATCH /api/admin/recipes/:id/toggle - Enable/disable a recipe
router.patch('/recipes/:id/toggle', asyncHandler(async (req, res) => {
  const { enabled } = req.body;
  
  validateRecipeToggle(enabled);

  const updatedRecipe = recipeStore.updateRecipeEnabledStatus(req.params.id, enabled);
  
  if (!updatedRecipe) {
    throw createError.notFound('Recipe');
  }

  successResponse(res, updatedRecipe, { message: `Recipe ${enabled ? 'enabled' : 'disabled'} successfully` });
}));

// DELETE /api/admin/recipes/:id - Delete a recipe
router.delete('/recipes/:id', asyncHandler(async (req, res) => {
  const deleted = recipeStore.deleteRecipe(req.params.id);
  
  if (!deleted) {
    throw createError.notFound('Recipe');
  }

  messageResponse(res, USER_MESSAGES.RECIPE_DELETED);
}));

// ==========================================
// VENDING MACHINE ENDPOINTS
// ==========================================

// GET /api/admin/vending-machines - List all vending machines
router.get('/vending-machines', asyncHandler(async (req, res) => {
  const machines = vendingMachineStore.getAllVendingMachines();
  listResponse(res, machines);
}));

// GET /api/admin/vending-machines/:id - Get a single vending machine
router.get('/vending-machines/:id', asyncHandler(async (req, res) => {
  const machine = vendingMachineStore.getVendingMachineById(req.params.id);
  if (!machine) {
    throw createError.notFound('Vending machine');
  }
  successResponse(res, machine);
}));

// POST /api/admin/vending-machines - Add a new vending machine
router.post('/vending-machines', asyncHandler(async (req, res) => {
  const { name, location } = req.body;
  
  validateVendingMachineCreate(name);

  const newMachine = vendingMachineStore.createVendingMachine({ name, location });

  createdResponse(res, newMachine, USER_MESSAGES.MACHINE_CREATED);
}));

// PUT /api/admin/vending-machines/:id - Update a vending machine
router.put('/vending-machines/:id', asyncHandler(async (req, res) => {
  const { name, location } = req.body;
  const updates = {};
  
  if (name) updates.name = name;
  if (location !== undefined) updates.location = location;

  const updatedMachine = vendingMachineStore.updateVendingMachine(req.params.id, updates);
  
  if (!updatedMachine) {
    throw createError.notFound('Vending machine');
  }

  successResponse(res, updatedMachine, { message: USER_MESSAGES.MACHINE_UPDATED });
}));

// DELETE /api/admin/vending-machines/:id - Delete a vending machine
router.delete('/vending-machines/:id', asyncHandler(async (req, res) => {
  const deleted = vendingMachineStore.deleteVendingMachine(req.params.id);
  
  if (!deleted) {
    throw createError.notFound('Vending machine');
  }

  messageResponse(res, 'Vending machine deleted successfully');
}));

module.exports = router;


