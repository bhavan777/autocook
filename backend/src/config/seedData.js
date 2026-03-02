const { USER_ROLES, MACHINE_STATUS } = require('./constants');

const USERS = [
  {
    id: '1',
    username: 'admin',
    password: 'admin123',
    role: USER_ROLES.ADMIN,
    profile: {
      name: 'Admin User',
      email: 'admin@autocook.local',
      phone: '+10000000001',
      address: 'Admin HQ'
    }
  },
  {
    id: '2',
    username: 'user',
    password: 'user123',
    role: USER_ROLES.USER,
    profile: {
      name: 'Default User',
      email: 'user@autocook.local',
      phone: '+10000000002',
      address: 'User Home'
    }
  }
];

const RECIPES = [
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

const VENDING_MACHINES = [
  {
    id: '1',
    name: 'Machine A',
    location: 'Building 1 - Floor 1',
    status: MACHINE_STATUS.AVAILABLE,
    createdAt: new Date().toISOString()
  },
  {
    id: '2',
    name: 'Machine B',
    location: 'Building 1 - Floor 2',
    status: MACHINE_STATUS.AVAILABLE,
    createdAt: new Date().toISOString()
  },
  {
    id: '3',
    name: 'Machine C',
    location: 'Building 2 - Lobby',
    status: MACHINE_STATUS.AVAILABLE,
    createdAt: new Date().toISOString()
  }
];

module.exports = {
  USERS,
  RECIPES,
  VENDING_MACHINES
};
