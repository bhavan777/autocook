const express = require('express');
const router = express.Router();
const recipeStore = require('../data/recipes');
const vendingMachineStore = require('../data/vendingMachines');
const orderStore = require('../data/orders');
const authStore = require('../data/auth');
const { authenticate } = require('../middleware/auth');

// All user routes require authentication (any role)
router.use(authenticate);

// GET /api/user/recipes - List all enabled recipes
router.get('/recipes', (req, res) => {
  try {
    const recipes = recipeStore.getEnabledRecipes();
    res.json({
      success: true,
      count: recipes.length,
      data: recipes
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch enabled recipes',
      message: error.message
    });
  }
});

// GET /api/user/vending-machines - List all vending machines with status
router.get('/vending-machines', (req, res) => {
  try {
    const machines = vendingMachineStore.getAllVendingMachines();
    res.json({
      success: true,
      count: machines.length,
      data: machines
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch vending machines',
      message: error.message
    });
  }
});

// POST /api/user/dishes - Start dish execution by recipe ID and machine ID
router.post('/dishes', (req, res) => {
  try {
    const { recipeId, machineId } = req.body;

    if (!recipeId) {
      return res.status(400).json({
        success: false,
        error: 'recipeId is required'
      });
    }

    if (!machineId) {
      return res.status(400).json({
        success: false,
        error: 'machineId is required'
      });
    }

    const result = recipeStore.startDish(recipeId, machineId);
    
    if (result.error === 'recipe_not_found') {
      return res.status(404).json({
        success: false,
        error: 'Recipe not found or not enabled'
      });
    }

    if (result.error === 'machine_not_found') {
      return res.status(404).json({
        success: false,
        error: 'Vending machine not found'
      });
    }

    if (result.error === 'machine_busy') {
      return res.status(409).json({
        success: false,
        error: 'Vending machine is busy with another dish',
        data: result.activeDish
      });
    }

    res.status(201).json({
      success: true,
      message: 'Dish started successfully',
      data: result.dish
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to start dish',
      message: error.message
    });
  }
});

// POST /api/user/orders - Place an order and start dish
router.post('/orders', (req, res) => {
  try {
    const { recipeId, machineId } = req.body;

    if (!recipeId) {
      return res.status(400).json({
        success: false,
        error: 'recipeId is required'
      });
    }

    if (!machineId) {
      return res.status(400).json({
        success: false,
        error: 'machineId is required'
      });
    }

    const result = orderStore.createOrder({
      userId: req.user.userId,
      recipeId,
      machineId
    });

    if (result.error === 'recipe_not_found') {
      return res.status(404).json({
        success: false,
        error: 'Recipe not found or not enabled'
      });
    }

    if (result.error === 'machine_not_found') {
      return res.status(404).json({
        success: false,
        error: 'Vending machine not found'
      });
    }

    if (result.error === 'machine_busy') {
      return res.status(409).json({
        success: false,
        error: 'Vending machine is busy with another dish',
        data: result.activeDish
      });
    }

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: {
        order: result.order,
        dish: result.dish
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to create order',
      message: error.message
    });
  }
});

// GET /api/user/orders - List orders for the current user
router.get('/orders', (req, res) => {
  try {
    const orders = orderStore.getOrdersByUserId(req.user.userId).map(order => {
      return orderStore.syncOrderWithDish(order.id) || order;
    });

    res.json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch orders',
      message: error.message
    });
  }
});

// GET /api/user/orders/:id - Get order details
router.get('/orders/:id', (req, res) => {
  try {
    const order = orderStore.syncOrderWithDish(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }

    if (order.userId !== req.user.userId) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch order',
      message: error.message
    });
  }
});

// GET /api/user/profile - Get profile data
router.get('/profile', (req, res) => {
  try {
    const profile = authStore.getUserById(req.user.userId)?.profile;
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch profile',
      message: error.message
    });
  }
});

// PUT /api/user/profile - Update profile data
router.put('/profile', (req, res) => {
  try {
    const { name, email, phone, address } = req.body;
    const updates = {};

    if (name !== undefined) updates.name = name;
    if (email !== undefined) updates.email = email;
    if (phone !== undefined) updates.phone = phone;
    if (address !== undefined) updates.address = address;

    const updatedProfile = authStore.updateUserProfile(req.user.userId, updates);
    if (!updatedProfile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedProfile
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to update profile',
      message: error.message
    });
  }
});

// GET /api/user/dishes/:id - Get live dish status
router.get('/dishes/:id', (req, res) => {
  try {
    const dish = recipeStore.getDishById(req.params.id);
    if (!dish) {
      return res.status(404).json({
        success: false,
        error: 'Dish not found'
      });
    }

    const refreshedDish = recipeStore.refreshDishProgress(dish);

    res.json({
      success: true,
      data: refreshedDish
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch dish status',
      message: error.message
    });
  }
});

// PATCH /api/user/dishes/:id/cancel - Cancel dish if in first half
router.patch('/dishes/:id/cancel', (req, res) => {
  try {
    const result = recipeStore.cancelDish(req.params.id);

    if (result.error === 'not_found') {
      return res.status(404).json({
        success: false,
        error: 'Dish not found'
      });
    }

    if (result.error === 'too_late') {
      return res.status(409).json({
        success: false,
        error: 'Dish cannot be cancelled after midpoint',
        data: result.dish
      });
    }

    if (result.error === 'not_in_progress') {
      return res.status(409).json({
        success: false,
        error: 'Dish is not in progress',
        data: result.dish
      });
    }

    res.json({
      success: true,
      message: 'Dish cancelled successfully',
      data: result.dish
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to cancel dish',
      message: error.message
    });
  }
});

module.exports = router;
