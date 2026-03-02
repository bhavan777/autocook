const express = require('express');
const router = express.Router();
const recipeStore = require('../data/recipes');
const vendingMachineStore = require('../data/vendingMachines');
const orderStore = require('../data/orders');
const userStore = require('../data/users');
const dishService = require('../services/dishService');
const orderService = require('../services/orderService');
const { authenticate } = require('../middleware/auth');
const { createError } = require('../utils/AppError');
const { asyncHandler } = require('../utils/errorHandler');
const { validateOrderCreate } = require('../utils/validation');
const { checkServiceResult } = require('../utils/errorMapping');
const { 
  listResponse, 
  successResponse, 
  dishStartedResponse, 
  orderCreatedResponse,
  profileUpdatedResponse,
  dishCancelledResponse
} = require('../utils/response');

// All user routes require authentication (any role)
router.use(authenticate);

// GET /api/user/recipes - List all enabled recipes
router.get('/recipes', asyncHandler(async (req, res) => {
  const recipes = recipeStore.getEnabledRecipes();
  listResponse(res, recipes);
}));

// GET /api/user/vending-machines - List all vending machines with status
router.get('/vending-machines', asyncHandler(async (req, res) => {
  const machines = vendingMachineStore.getAllVendingMachines();
  listResponse(res, machines);
}));

// POST /api/user/dishes - Start dish execution by recipe ID and machine ID
router.post('/dishes', asyncHandler(async (req, res) => {
  const { recipeId, machineId } = req.body;

  validateOrderCreate(recipeId, machineId);

  const result = dishService.startDish(recipeId, machineId);
  checkServiceResult(result);

  dishStartedResponse(res, result.dish);
}));

// POST /api/user/orders - Place an order and start dish
router.post('/orders', asyncHandler(async (req, res) => {
  const { recipeId, machineId } = req.body;

  validateOrderCreate(recipeId, machineId);

  const result = orderService.createOrder({
    userId: req.user.userId,
    recipeId,
    machineId
  });

  checkServiceResult(result);

  orderCreatedResponse(res, result.order, result.dish);
}));

// GET /api/user/orders - List orders for the current user
router.get('/orders', asyncHandler(async (req, res) => {
  const orders = orderStore.getOrdersByUserId(req.user.userId).map(order => {
    return orderService.getOrderWithDishStatus(order.id) || order;
  });

  listResponse(res, orders);
}));

// GET /api/user/orders/:id - Get order details
router.get('/orders/:id', asyncHandler(async (req, res) => {
  const order = orderService.getOrderWithDishStatus(req.params.id);
  if (!order) {
    throw createError.orderNotFound();
  }

  if (order.userId !== req.user.userId) {
    throw createError.accessDenied();
  }

  successResponse(res, order);
}));

// GET /api/user/profile - Get profile data
router.get('/profile', asyncHandler(async (req, res) => {
  const profile = userStore.getUserById(req.user.userId)?.profile;
  if (!profile) {
    throw createError.profileNotFound();
  }

  successResponse(res, profile);
}));

// PUT /api/user/profile - Update profile data
router.put('/profile', asyncHandler(async (req, res) => {
  const { name, email, phone, address } = req.body;
  const updates = {};

  if (name !== undefined) updates.name = name;
  if (email !== undefined) updates.email = email;
  if (phone !== undefined) updates.phone = phone;
  if (address !== undefined) updates.address = address;

  const updatedProfile = userStore.updateUserProfile(req.user.userId, updates);
  if (!updatedProfile) {
    throw createError.profileNotFound();
  }

  profileUpdatedResponse(res, updatedProfile);
}));

// GET /api/user/dishes/:id - Get live dish status
router.get('/dishes/:id', asyncHandler(async (req, res) => {
  const dish = dishService.getDishStatus(req.params.id);
  if (!dish) {
    throw createError.dishNotFound();
  }

  successResponse(res, dish);
}));

// PATCH /api/user/dishes/:id/cancel - Cancel dish if in first half
router.patch('/dishes/:id/cancel', asyncHandler(async (req, res) => {
  const result = dishService.cancelDish(req.params.id);

  checkServiceResult(result);

  dishCancelledResponse(res, result.dish);
}));

module.exports = router;


