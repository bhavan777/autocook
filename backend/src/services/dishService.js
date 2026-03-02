const dishStore = require('../data/dishes');
const vendingMachineStore = require('../data/vendingMachines');
const { MACHINE_STATUS, DISH_STATUS, ERROR_RESULT_CODES } = require('../config/constants');

// Dish service - orchestrates dish operations with machine status management

// Start a dish on a vending machine
function startDish(recipeId, machineId) {
  // Check if vending machine exists
  const machine = vendingMachineStore.getVendingMachineById(machineId);
  if (!machine) return { error: ERROR_RESULT_CODES.MACHINE_NOT_FOUND };

  // Check if machine already has an active dish
  const activeDish = dishStore.getActiveDishForMachine(machineId);
  if (activeDish) {
    return { error: ERROR_RESULT_CODES.MACHINE_BUSY, activeDish };
  }

  // Start dish execution
  const result = dishStore.startDishExecution(recipeId, machineId, machine.name);
  if (result.error) return result;

  // Mark machine as busy
  vendingMachineStore.updateMachineStatus(machineId, MACHINE_STATUS.BUSY);

  return { dish: result.dish };
}

// Get dish status with progress refresh
function getDishStatus(dishId) {
  const dish = dishStore.getDishById(dishId);
  if (!dish) return null;

  const refreshedDish = dishStore.refreshDishProgress(dish);

  // If dish completed, free up the machine
  if (refreshedDish.status === DISH_STATUS.COMPLETED && dish.status !== DISH_STATUS.COMPLETED) {
    vendingMachineStore.updateMachineStatus(dish.machineId, MACHINE_STATUS.AVAILABLE);
  }

  return refreshedDish;
}

// Cancel a dish
function cancelDish(dishId) {
  const result = dishStore.cancelDishExecution(dishId);
  
  if (result.dish && result.dish.status === DISH_STATUS.CANCELLED) {
    // Free up the machine
    vendingMachineStore.updateMachineStatus(result.dish.machineId, MACHINE_STATUS.AVAILABLE);
  }

  return result;
}

// Check if machine is available
function checkMachineAvailability(machineId) {
  const machine = vendingMachineStore.getVendingMachineById(machineId);
  if (!machine) return { error: ERROR_RESULT_CODES.MACHINE_NOT_FOUND };

  const activeDish = dishStore.getActiveDishForMachine(machineId);
  if (activeDish) {
    return { error: ERROR_RESULT_CODES.MACHINE_BUSY, activeDish };
  }

  return { machine };
}

module.exports = {
  startDish,
  getDishStatus,
  cancelDish,
  checkMachineAvailability
};
