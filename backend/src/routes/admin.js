const express = require('express');
const router = express.Router();
const recipeStore = require('../data/recipes');
const vendingMachineStore = require('../data/vendingMachines');
const { authenticate, requireRole } = require('../middleware/auth');

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(requireRole('admin'));

// GET /api/admin/recipes - List all available recipes
router.get('/recipes', (req, res) => {
  try {
    const recipes = recipeStore.getAllRecipes();
    res.json({
      success: true,
      count: recipes.length,
      data: recipes
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch recipes',
      message: error.message
    });
  }
});

// GET /api/admin/recipes/:id - Get a single recipe by ID
router.get('/recipes/:id', (req, res) => {
  try {
    const recipe = recipeStore.getRecipeById(req.params.id);
    if (!recipe) {
      return res.status(404).json({
        success: false,
        error: 'Recipe not found'
      });
    }
    res.json({
      success: true,
      data: recipe
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch recipe',
      message: error.message
    });
  }
});

// POST /api/admin/recipes - Add a new recipe
router.post('/recipes', (req, res) => {
  try {
    const { name, description, ingredients, steps, enabled } = req.body;
    
    if (!name) {
      return res.status(400).json({
        success: false,
        error: 'Recipe name is required'
      });
    }

    if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'At least one ingredient is required'
      });
    }

    if (!steps || !Array.isArray(steps) || steps.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'At least one step is required'
      });
    }

    const newRecipe = recipeStore.addRecipe({
      name,
      description,
      ingredients,
      steps,
      enabled
    });

    res.status(201).json({
      success: true,
      message: 'Recipe created successfully',
      data: newRecipe
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to create recipe',
      message: error.message
    });
  }
});

// PUT /api/admin/recipes/:id - Update an existing recipe
router.put('/recipes/:id', (req, res) => {
  try {
    const { name, description, ingredients, steps, enabled } = req.body;
    const updates = {};
    
    if (name) updates.name = name;
    if (description !== undefined) updates.description = description;
    if (ingredients) updates.ingredients = ingredients;
    if (steps) updates.steps = steps;
    if (enabled !== undefined) updates.enabled = enabled;

    const updatedRecipe = recipeStore.updateRecipe(req.params.id, updates);
    
    if (!updatedRecipe) {
      return res.status(404).json({
        success: false,
        error: 'Recipe not found'
      });
    }

    res.json({
      success: true,
      message: 'Recipe updated successfully',
      data: updatedRecipe
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to update recipe',
      message: error.message
    });
  }
});

// PATCH /api/admin/recipes/:id/toggle - Enable/disable a recipe
router.patch('/recipes/:id/toggle', (req, res) => {
  try {
    const { enabled } = req.body;
    
    if (enabled === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Enabled status is required'
      });
    }

    const updatedRecipe = recipeStore.toggleRecipeStatus(req.params.id, enabled);
    
    if (!updatedRecipe) {
      return res.status(404).json({
        success: false,
        error: 'Recipe not found'
      });
    }

    res.json({
      success: true,
      message: `Recipe ${enabled ? 'enabled' : 'disabled'} successfully`,
      data: updatedRecipe
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to toggle recipe status',
      message: error.message
    });
  }
});

// DELETE /api/admin/recipes/:id - Delete a recipe
router.delete('/recipes/:id', (req, res) => {
  try {
    const deleted = recipeStore.deleteRecipe(req.params.id);
    
    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: 'Recipe not found'
      });
    }

    res.json({
      success: true,
      message: 'Recipe deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to delete recipe',
      message: error.message
    });
  }
});

// ==========================================
// VENDING MACHINE ENDPOINTS
// ==========================================

// GET /api/admin/vending-machines - List all vending machines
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

// GET /api/admin/vending-machines/:id - Get a single vending machine
router.get('/vending-machines/:id', (req, res) => {
  try {
    const machine = vendingMachineStore.getVendingMachineById(req.params.id);
    if (!machine) {
      return res.status(404).json({
        success: false,
        error: 'Vending machine not found'
      });
    }
    res.json({
      success: true,
      data: machine
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch vending machine',
      message: error.message
    });
  }
});

// POST /api/admin/vending-machines - Add a new vending machine
router.post('/vending-machines', (req, res) => {
  try {
    const { name, location } = req.body;
    
    if (!name) {
      return res.status(400).json({
        success: false,
        error: 'Vending machine name is required'
      });
    }

    const newMachine = vendingMachineStore.addVendingMachine({ name, location });

    res.status(201).json({
      success: true,
      message: 'Vending machine created successfully',
      data: newMachine
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to create vending machine',
      message: error.message
    });
  }
});

// PUT /api/admin/vending-machines/:id - Update a vending machine
router.put('/vending-machines/:id', (req, res) => {
  try {
    const { name, location } = req.body;
    const updates = {};
    
    if (name) updates.name = name;
    if (location !== undefined) updates.location = location;

    const updatedMachine = vendingMachineStore.updateVendingMachine(req.params.id, updates);
    
    if (!updatedMachine) {
      return res.status(404).json({
        success: false,
        error: 'Vending machine not found'
      });
    }

    res.json({
      success: true,
      message: 'Vending machine updated successfully',
      data: updatedMachine
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to update vending machine',
      message: error.message
    });
  }
});

// DELETE /api/admin/vending-machines/:id - Delete a vending machine
router.delete('/vending-machines/:id', (req, res) => {
  try {
    const deleted = vendingMachineStore.deleteVendingMachine(req.params.id);
    
    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: 'Vending machine not found'
      });
    }

    res.json({
      success: true,
      message: 'Vending machine deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to delete vending machine',
      message: error.message
    });
  }
});

module.exports = router;

