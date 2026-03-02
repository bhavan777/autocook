const { v4: uuidv4 } = require('uuid');
const { VENDING_MACHINES } = require('../config/seedData');
const { MACHINE_STATUS } = require('../config/constants');

// Vending machine data management - handles vending machine records only

// In-memory storage for vending machines
let vendingMachines = [...VENDING_MACHINES];

// Get all vending machines
function getAllVendingMachines() {
  return vendingMachines;
}

// Get vending machine by ID
function getVendingMachineById(id) {
  return vendingMachines.find(machine => machine.id === id);
}

// Create a new vending machine
function createVendingMachine(machineData) {
  const newMachine = {
    id: uuidv4(),
    name: machineData.name,
    location: machineData.location || '',
    status: MACHINE_STATUS.AVAILABLE,
    createdAt: new Date().toISOString()
  };
  vendingMachines.push(newMachine);
  return newMachine;
}

// Update vending machine
function updateVendingMachine(id, updates) {
  const machine = vendingMachines.find(m => m.id === id);
  if (!machine) return null;
  
  if (updates.name) machine.name = updates.name;
  if (updates.location !== undefined) machine.location = updates.location;
  if (updates.status) machine.status = updates.status;
  
  return machine;
}

// Delete vending machine
function deleteVendingMachine(id) {
  const index = vendingMachines.findIndex(m => m.id === id);
  if (index === -1) return false;
  
  vendingMachines.splice(index, 1);
  return true;
}

// Update machine status
function updateMachineStatus(id, status) {
  const machine = vendingMachines.find(m => m.id === id);
  if (!machine) return null;
  
  machine.status = status;
  return machine;
}

// Get available machines
function getAvailableMachines() {
  return vendingMachines.filter(m => m.status === MACHINE_STATUS.AVAILABLE);
}

module.exports = {
  getAllVendingMachines,
  getVendingMachineById,
  createVendingMachine,
  updateVendingMachine,
  deleteVendingMachine,
  updateMachineStatus,
  getAvailableMachines
};

