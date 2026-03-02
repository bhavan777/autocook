const { v4: uuidv4 } = require('uuid');
const { RECIPES } = require('../config/seedData');
const { DEFAULT_RECIPE_CONFIG } = require('../config/constants');

// Recipe data management - handles recipe records only

// In-memory storage for recipes
let recipes = [...RECIPES];

// Get all recipes
function getAllRecipes() {
  return recipes;
}

// Get recipe by ID
function getRecipeById(id) {
  return recipes.find(recipe => recipe.id === id);
}

// Create a new recipe
function createRecipe(recipeData) {
  const newRecipe = {
    id: uuidv4(),
    name: recipeData.name,
    description: recipeData.description || DEFAULT_RECIPE_CONFIG.DESCRIPTION,
    enabled: recipeData.enabled !== undefined ? recipeData.enabled : DEFAULT_RECIPE_CONFIG.ENABLED,
    ingredients: recipeData.ingredients || DEFAULT_RECIPE_CONFIG.INGREDIENTS,
    steps: recipeData.steps || DEFAULT_RECIPE_CONFIG.STEPS,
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
function updateRecipeEnabledStatus(id, enabled) {
  const recipe = recipes.find(recipe => recipe.id === id);
  if (!recipe) return null;
  
  recipe.enabled = enabled;
  return recipe;
}

// Get all enabled recipes
function getEnabledRecipes() {
  return recipes.filter(recipe => recipe.enabled);
}

module.exports = {
  getAllRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  updateRecipeEnabledStatus,
  getEnabledRecipes
};

