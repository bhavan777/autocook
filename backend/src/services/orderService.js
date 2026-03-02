const { v4: uuidv4 } = require('uuid');
const orderStore = require('../data/orders');
const recipeStore = require('../data/recipes');
const dishStore = require('../data/dishes');
const vendingMachineStore = require('../data/vendingMachines');
const { MACHINE_STATUS, DISH_STATUS, ERROR_RESULT_CODES } = require('../config/constants');

// Order service - orchestrates order creation with dish and machine management

// Create an order and start dish execution
function createOrder({ userId, recipeId, machineId }) {
  const recipe = recipeStore.getRecipeById(recipeId);
  if (!recipe || !recipe.enabled) return { error: ERROR_RESULT_CODES.RECIPE_NOT_FOUND };

  const machine = vendingMachineStore.getVendingMachineById(machineId);
  if (!machine) return { error: ERROR_RESULT_CODES.MACHINE_NOT_FOUND };

  const activeDish = dishStore.getActiveDishForMachine(machineId);
  if (activeDish) {
    return { error: ERROR_RESULT_CODES.MACHINE_BUSY, activeDish };
  }

  // Create dish
  const dishResult = dishStore.startDishExecution(recipeId, machineId, machine.name);
  if (dishResult.error) return dishResult;

  const createdDish = dishResult.dish;

  // Mark machine as busy
  vendingMachineStore.updateMachineStatus(machineId, MACHINE_STATUS.BUSY);

  // Create order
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

  orderStore.addOrder(order);

  return { order, dish: createdDish };
}

// Get order with synced dish status
function getOrderWithDishStatus(orderId) {
  const order = orderStore.getOrderById(orderId);
  if (!order) return null;

  const dish = dishStore.getDishById(order.dishId);
  if (!dish) return order;

  // Refresh dish progress
  const refreshedDish = dishStore.refreshDishProgress(dish);

  // If dish completed, free up the machine and update order
  if (refreshedDish.status === DISH_STATUS.COMPLETED && dish.status !== DISH_STATUS.COMPLETED) {
    vendingMachineStore.updateMachineStatus(dish.machineId, MACHINE_STATUS.AVAILABLE);
  }

  // Update order status if changed
  if (refreshedDish.status !== order.status) {
    orderStore.updateOrderStatus(orderId, refreshedDish.status);
  }

  return {
    ...order,
    status: refreshedDish.status,
    dish: refreshedDish
  };
}

module.exports = {
  createOrder,
  getOrderWithDishStatus
};
