const { v4: uuidv4 } = require('uuid');
const recipeStore = require('./recipes');
const vendingMachineStore = require('./vendingMachines');

// In-memory storage for orders
let orders = [];

// Create a new order
function createOrder({ userId, recipeId, machineId }) {
  const recipe = recipeStore.getRecipeById(recipeId);
  if (!recipe || !recipe.enabled) return { error: 'recipe_not_found' };

  const machine = vendingMachineStore.getVendingMachineById(machineId);
  if (!machine) return { error: 'machine_not_found' };

  const activeDish = recipeStore.getActiveDishForMachine(machineId);
  if (activeDish) {
    return { error: 'machine_busy', activeDish };
  }

  const dish = {
    id: uuidv4(),
    recipeId: recipe.id,
    recipeName: recipe.name,
    machineId,
    machineName: machine.name,
    totalSteps: recipe.steps.length,
    currentStep: 1,
    status: 'in_progress',
    startedAt: new Date().toISOString(),
    lastUpdatedAt: new Date().toISOString(),
    stepDurationSeconds: recipeStore.getStepDurationSeconds()
  };

  const createdDish = recipeStore.addDish(dish);

  const order = {
    id: uuidv4(),
    userId,
    recipeId,
    recipeName: recipe.name,
    machineId,
    machineName: machine.name,
    dishId: createdDish.id,
    status: createdDish.status,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  orders.push(order);
  return { order, dish: createdDish };
}

// Get all orders
function getAllOrders() {
  return orders;
}

// Get orders for a user
function getOrdersByUserId(userId) {
  return orders.filter(order => order.userId === userId);
}

// Get order by ID
function getOrderById(orderId) {
  return orders.find(order => order.id === orderId);
}

// Update order status
function updateOrderStatus(orderId, status) {
  const order = getOrderById(orderId);
  if (!order) return null;
  order.status = status;
  order.updatedAt = new Date().toISOString();
  return order;
}

// Sync order status from dish status
function syncOrderWithDish(orderId) {
  const order = getOrderById(orderId);
  if (!order) return null;

  const dish = recipeStore.getDishById(order.dishId);
  if (!dish) return order;

  // Ensure we are working with a fresh copy of the dish progress
  const refreshedDish = recipeStore.refreshDishProgress(dish);

  if (refreshedDish.status !== order.status) {
    order.status = refreshedDish.status;
    order.updatedAt = new Date().toISOString();
  }

  return {
    ...order,
    dish: refreshedDish
  };
}

module.exports = {
  createOrder,
  getAllOrders,
  getOrdersByUserId,
  getOrderById,
  updateOrderStatus,
  syncOrderWithDish
};
