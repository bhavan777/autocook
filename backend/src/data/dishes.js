const { v4: uuidv4 } = require('uuid');
const recipeStore = require('./recipes');

// Dish data management - handles dish execution records only

// In-memory storage for dish executions
let dishes = [];

const { DISH_CONFIG, DISH_STATUS, ORDER_CONFIG, ERROR_RESULT_CODES } = require('../config/constants');

// Step duration constant
const { STEP_DURATION_SECONDS, HALF_POINT_DIVISOR } = DISH_CONFIG;
const { INITIAL_STEP } = ORDER_CONFIG;

// Get step duration
function getStepDurationSeconds() {
  return STEP_DURATION_SECONDS;
}

// Get all dishes
function getAllDishes() {
  return dishes;
}

// Get dish by ID
function getDishById(dishId) {
  return dishes.find(dish => dish.id === dishId);
}

// Get dishes by machine ID
function getDishesByMachineId(machineId) {
  return dishes.filter(dish => dish.machineId === machineId);
}

// Get active dish for a vending machine
function getActiveDishForMachine(machineId) {
  return dishes.find(dish => dish.machineId === machineId && dish.status === DISH_STATUS.IN_PROGRESS);
}

// Create a new dish record
function createDish(dishData) {
  dishes.push(dishData);
  return dishData;
}

// Create and start a new dish execution
function startDishExecution(recipeId, machineId, machineName) {
  const recipe = recipeStore.getRecipeById(recipeId);
  if (!recipe || !recipe.enabled) return { error: ERROR_RESULT_CODES.RECIPE_NOT_FOUND };

  const dish = {
    id: uuidv4(),
    recipeId: recipe.id,
    recipeName: recipe.name,
    machineId: machineId,
    machineName: machineName,
    totalSteps: recipe.steps.length,
    currentStep: INITIAL_STEP,
    status: DISH_STATUS.IN_PROGRESS,
    startedAt: new Date().toISOString(),
    lastUpdatedAt: new Date().toISOString(),
    stepDurationSeconds: STEP_DURATION_SECONDS
  };

  createDish(dish);
  return { dish };
}

// Update dish progress based on elapsed time
function refreshDishProgress(dish) {
  if (!dish || dish.status !== DISH_STATUS.IN_PROGRESS) return dish;

  const now = new Date();
  const startedAt = new Date(dish.startedAt);
  const elapsedSeconds = Math.floor((now.getTime() - startedAt.getTime()) / 1000);
  const computedStep = Math.min(
    dish.totalSteps,
    Math.max(INITIAL_STEP, Math.floor(elapsedSeconds / dish.stepDurationSeconds) + INITIAL_STEP)
  );

  if (computedStep !== dish.currentStep) {
    dish.currentStep = computedStep;
    dish.lastUpdatedAt = now.toISOString();
  }

  if (dish.currentStep >= dish.totalSteps) {
    dish.status = DISH_STATUS.COMPLETED;
    dish.completedAt = now.toISOString();
  }

  return dish;
}

// Cancel dish execution
function cancelDishExecution(dishId) {
  const dish = getDishById(dishId);
  if (!dish) return { error: ERROR_RESULT_CODES.NOT_FOUND };

  refreshDishProgress(dish);

  const halfPoint = Math.ceil(dish.totalSteps / HALF_POINT_DIVISOR);
  if (dish.currentStep > halfPoint) {
    return { error: ERROR_RESULT_CODES.TOO_LATE, dish };
  }

  if (dish.status !== DISH_STATUS.IN_PROGRESS) {
    return { error: ERROR_RESULT_CODES.NOT_IN_PROGRESS, dish };
  }

  dish.status = DISH_STATUS.CANCELLED;
  dish.cancelledAt = new Date().toISOString();
  dish.lastUpdatedAt = dish.cancelledAt;

  return { dish };
}

module.exports = {
  getStepDurationSeconds,
  getAllDishes,
  getDishById,
  getDishesByMachineId,
  getActiveDishForMachine,
  createDish,
  startDishExecution,
  refreshDishProgress,
  cancelDishExecution
};
