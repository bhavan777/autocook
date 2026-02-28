const { v4: uuidv4 } = require('uuid');
const vendingMachineStore = require('./vendingMachines');

// In-memory storage for recipes
let recipes = [
  {
    id: '1',
    name: 'Classic Pancakes',
    description: 'Fluffy pancakes perfect for breakfast',
    enabled: true,
    ingredients: [
      { name: 'Flour', quantity: '2 cups' },
      { name: 'Milk', quantity: '1.5 cups' },
      { name: 'Eggs', quantity: '2' },
      { name: 'Sugar', quantity: '2 tbsp' },
      { name: 'Baking Powder', quantity: '2 tsp' }
    ],
    steps: [
      { step: 1, instruction: 'Mix flour, sugar, and baking powder in a bowl' },
      { step: 2, instruction: 'Add milk and eggs, whisk until smooth' },
      { step: 3, instruction: 'Heat a pan over medium heat' },
      { step: 4, instruction: 'Pour batter and cook until bubbles form' },
      { step: 5, instruction: 'Flip and cook other side until golden' }
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: '2',
    name: 'Scrambled Eggs',
    description: 'Quick and easy scrambled eggs',
    enabled: true,
    ingredients: [
      { name: 'Eggs', quantity: '3' },
      { name: 'Butter', quantity: '1 tbsp' },
      { name: 'Salt', quantity: 'to taste' },
      { name: 'Pepper', quantity: 'to taste' }
    ],
    steps: [
      { step: 1, instruction: 'Crack eggs into a bowl and beat' },
      { step: 2, instruction: 'Melt butter in a pan over low heat' },
      { step: 3, instruction: 'Pour eggs into the pan' },
      { step: 4, instruction: 'Stir gently until eggs are set' },
      { step: 5, instruction: 'Season with salt and pepper' }
    ],
    createdAt: new Date().toISOString()
  }
];

// In-memory storage for dish executions
let dishes = [];
const STEP_DURATION_SECONDS = 5;

function getStepDurationSeconds() {
  return STEP_DURATION_SECONDS;
}

// Get all recipes
function getAllRecipes() {
  return recipes;
}

// Get recipe by ID
function getRecipeById(id) {
  return recipes.find(recipe => recipe.id === id);
}

// Add a new recipe
function addRecipe(recipeData) {
  const newRecipe = {
    id: uuidv4(),
    name: recipeData.name,
    description: recipeData.description || '',
    enabled: recipeData.enabled !== undefined ? recipeData.enabled : true,
    ingredients: recipeData.ingredients || [],
    steps: recipeData.steps || [],
    createdAt: new Date().toISOString()
  };
  recipes.push(newRecipe);
  return newRecipe;
}

// Update recipe
function updateRecipe(id, updates) {
  const index = recipes.findIndex(recipe => recipe.id === id);
  if (index === -1) return null;
  
  recipes[index] = { ...recipes[index], ...updates };
  return recipes[index];
}

// Delete recipe
function deleteRecipe(id) {
  const index = recipes.findIndex(recipe => recipe.id === id);
  if (index === -1) return false;
  
  recipes.splice(index, 1);
  return true;
}

// Toggle recipe enabled status
function toggleRecipeStatus(id, enabled) {
  const recipe = recipes.find(recipe => recipe.id === id);
  if (!recipe) return null;
  
  recipe.enabled = enabled;
  return recipe;
}

// Get all enabled recipes
function getEnabledRecipes() {
  return recipes.filter(recipe => recipe.enabled);
}

// Get active dish for a vending machine
function getActiveDishForMachine(machineId) {
  return dishes.find(dish => dish.machineId === machineId && dish.status === 'in_progress');
}

// Start dish execution for a recipe on a vending machine
function startDish(recipeId, machineId) {
  const recipe = getRecipeById(recipeId);
  if (!recipe || !recipe.enabled) return { error: 'recipe_not_found' };

  // Check if vending machine exists
  const machine = vendingMachineStore.getVendingMachineById(machineId);
  if (!machine) return { error: 'machine_not_found' };

  // Check if machine already has an active dish
  const activeDish = getActiveDishForMachine(machineId);
  if (activeDish) {
    return { error: 'machine_busy', activeDish };
  }

  const dish = {
    id: uuidv4(),
    recipeId: recipe.id,
    recipeName: recipe.name,
    machineId: machineId,
    machineName: machine.name,
    totalSteps: recipe.steps.length,
    currentStep: 1,
    status: 'in_progress',
    startedAt: new Date().toISOString(),
    lastUpdatedAt: new Date().toISOString(),
    stepDurationSeconds: STEP_DURATION_SECONDS
  };

  const createdDish = addDish(dish);
  
  return { dish: createdDish };
}

// Add dish and mark machine busy
function addDish(dish) {
  dishes.push(dish);
  vendingMachineStore.setMachineStatus(dish.machineId, 'busy');
  return dish;
}

// Get dish by ID
function getDishById(dishId) {
  return dishes.find(dish => dish.id === dishId);
}

// Get all dishes
function getAllDishes() {
  return dishes;
}

// Get dishes by machine ID
function getDishesByMachineId(machineId) {
  return dishes.filter(dish => dish.machineId === machineId);
}

// Simulate dish progress based on elapsed time
function refreshDishProgress(dish) {
  if (!dish || dish.status !== 'in_progress') return dish;

  const now = new Date();
  const startedAt = new Date(dish.startedAt);
  const elapsedSeconds = Math.floor((now.getTime() - startedAt.getTime()) / 1000);
  const computedStep = Math.min(
    dish.totalSteps,
    Math.max(1, Math.floor(elapsedSeconds / dish.stepDurationSeconds) + 1)
  );

  if (computedStep !== dish.currentStep) {
    dish.currentStep = computedStep;
    dish.lastUpdatedAt = now.toISOString();
  }

  if (dish.currentStep >= dish.totalSteps) {
    dish.status = 'completed';
    dish.completedAt = now.toISOString();
    // Free up the machine
    vendingMachineStore.setMachineStatus(dish.machineId, 'available');
  }

  return dish;
}

// Cancel dish execution if in first half
function cancelDish(dishId) {
  const dish = getDishById(dishId);
  if (!dish) return { error: 'not_found' };

  refreshDishProgress(dish);

  const halfPoint = Math.ceil(dish.totalSteps / 2);
  if (dish.currentStep > halfPoint) {
    return { error: 'too_late', dish };
  }

  if (dish.status !== 'in_progress') {
    return { error: 'not_in_progress', dish };
  }

  dish.status = 'cancelled';
  dish.cancelledAt = new Date().toISOString();
  dish.lastUpdatedAt = dish.cancelledAt;
  
  // Free up the machine
  vendingMachineStore.setMachineStatus(dish.machineId, 'available');

  return { dish };
}

module.exports = {
  getAllRecipes,
  getRecipeById,
  addRecipe,
  updateRecipe,
  deleteRecipe,
  toggleRecipeStatus,
  getEnabledRecipes,
  getStepDurationSeconds,
  addDish,
  startDish,
  getDishById,
  getAllDishes,
  getDishesByMachineId,
  getActiveDishForMachine,
  refreshDishProgress,
  cancelDish
};
