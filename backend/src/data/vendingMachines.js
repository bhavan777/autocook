const { v4: uuidv4 } = require('uuid');

// In-memory storage for vending machines
let vendingMachines = [
  {
    id: '1',
    name: 'Machine A',
    location: 'Building 1 - Floor 1',
    status: 'available',
    createdAt: new Date().toISOString()
  },
  {
    id: '2',
    name: 'Machine B',
    location: 'Building 1 - Floor 2',
    status: 'available',
    createdAt: new Date().toISOString()
  },
  {
    id: '3',
    name: 'Machine C',
    location: 'Building 2 - Lobby',
    status: 'available',
    createdAt: new Date().toISOString()
  }
];

// Get all vending machines
function getAllVendingMachines() {
  return vendingMachines;
}

// Get vending machine by ID
function getVendingMachineById(id) {
  return vendingMachines.find(machine => machine.id === id);
}

// Add a new vending machine
function addVendingMachine(machineData) {
  const newMachine = {
    id: uuidv4(),
    name: machineData.name,
    location: machineData.location || '',
    status: 'available',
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

// Set machine status
function setMachineStatus(id, status) {
  const machine = vendingMachines.find(m => m.id === id);
  if (!machine) return null;
  
  machine.status = status;
  return machine;
}

// Get available machines
function getAvailableMachines() {
  return vendingMachines.filter(m => m.status === 'available');
}

module.exports = {
  getAllVendingMachines,
  getVendingMachineById,
  addVendingMachine,
  updateVendingMachine,
  deleteVendingMachine,
  setMachineStatus,
  getAvailableMachines
};
