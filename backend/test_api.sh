#!/bin/bash

# Autocook API Test Script
# Run this script after starting the server with: npm start
# Usage: ./test_api.sh

BASE_URL="http://localhost:3000"

echo "=========================================="
echo "  Autocook API Test Suite"
echo "=========================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Helper function to print test results
print_result() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✓ PASSED${NC}: $2"
    else
        echo -e "${RED}✗ FAILED${NC}: $2"
    fi
    echo ""
}

echo "------------------------------------------"
echo "Test 1: Health Check"
echo "------------------------------------------"
response=$(curl -s -w "\n%{http_code}" "$BASE_URL/health")
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')
echo "Response: $body"
echo "HTTP Status: $http_code"
[ "$http_code" -eq 200 ] && print_result 0 "Health check endpoint" || print_result 1 "Health check endpoint"

echo "------------------------------------------"
echo "Test 2: Root Endpoint"
echo "------------------------------------------"
response=$(curl -s -w "\n%{http_code}" "$BASE_URL/")
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')
echo "Response: $body"
echo "HTTP Status: $http_code"
[ "$http_code" -eq 200 ] && print_result 0 "Root endpoint" || print_result 1 "Root endpoint"

echo "=========================================="
echo "  AUTH ENDPOINTS"
echo "=========================================="

echo ""
echo "------------------------------------------"
echo "Test 3: Login as Admin (POST /api/auth/login)"
echo "------------------------------------------"
response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}')
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')
echo "Response: $body"
echo "HTTP Status: $http_code"
admin_token=$(echo "$body" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
echo "Admin token: $admin_token"
[ "$http_code" -eq 200 ] && print_result 0 "Admin login" || print_result 1 "Admin login"

echo "------------------------------------------"
echo "Test 4: Login as User (POST /api/auth/login)"
echo "------------------------------------------"
response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"username": "user", "password": "user123"}')
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')
echo "Response: $body"
echo "HTTP Status: $http_code"
user_token=$(echo "$body" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
echo "User token: $user_token"
[ "$http_code" -eq 200 ] && print_result 0 "User login" || print_result 1 "User login"

echo "------------------------------------------"
echo "Test 5: Login with Invalid Credentials (POST /api/auth/login)"
echo "------------------------------------------"
response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "wrongpassword"}')
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')
echo "Response: $body"
echo "HTTP Status: $http_code"
[ "$http_code" -eq 401 ] && print_result 0 "Invalid login returns 401" || print_result 1 "Invalid login returns 401"

echo "------------------------------------------"
echo "Test 6: Request OTP Reset (POST /api/auth/request-reset)"
echo "------------------------------------------"
response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/auth/request-reset" \
  -H "Content-Type: application/json" \
  -d '{"username": "user"}')
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')
echo "Response: $body"
echo "HTTP Status: $http_code"
otp_code=$(echo "$body" | grep -o '"otp":"[^"]*"' | cut -d'"' -f4)
echo "OTP code: $otp_code"
[ "$http_code" -eq 200 ] && print_result 0 "Request OTP reset" || print_result 1 "Request OTP reset"

echo "------------------------------------------"
echo "Test 7: Reset Password with OTP (POST /api/auth/reset-password)"
echo "------------------------------------------"
if [ -n "$otp_code" ]; then
  response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/auth/reset-password" \
    -H "Content-Type: application/json" \
    -d "{\"username\": \"user\", \"otp\": \"$otp_code\", \"newPassword\": \"newpass123\"}")
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 200 ] && print_result 0 "Reset password with OTP" || print_result 1 "Reset password with OTP"
else
  echo "Skipping test - no OTP code"
  print_result 1 "Reset password with OTP"
fi

echo "------------------------------------------"
echo "Test 8: Login With New Password (POST /api/auth/login)"
echo "------------------------------------------"
response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"username": "user", "password": "newpass123"}')
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')
echo "Response: $body"
echo "HTTP Status: $http_code"
user_token=$(echo "$body" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
echo "User token (new login): $user_token"
[ "$http_code" -eq 200 ] && print_result 0 "Login with new password" || print_result 1 "Login with new password"

echo "------------------------------------------"
echo "Test 9: Get Current User Info (GET /api/auth/me)"
echo "------------------------------------------"
if [ -n "$admin_token" ]; then
  response=$(curl -s -w "\n%{http_code}" "$BASE_URL/api/auth/me" \
    -H "Authorization: Bearer $admin_token")
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 200 ] && print_result 0 "Get current user info" || print_result 1 "Get current user info"
else
  echo "Skipping test - no admin token"
  print_result 1 "Get current user info"
fi

echo "------------------------------------------"
echo "Test 10: Access Protected Endpoint Without Token"
echo "------------------------------------------"
response=$(curl -s -w "\n%{http_code}" "$BASE_URL/api/admin/recipes")
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')
echo "Response: $body"
echo "HTTP Status: $http_code"
[ "$http_code" -eq 401 ] && print_result 0 "No token returns 401" || print_result 1 "No token returns 401"

echo "------------------------------------------"
echo "Test 11: Access Admin Endpoint as User (forbidden)"
echo "------------------------------------------"
if [ -n "$user_token" ]; then
  response=$(curl -s -w "\n%{http_code}" "$BASE_URL/api/admin/recipes" \
    -H "Authorization: Bearer $user_token")
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 403 ] && print_result 0 "User role returns 403 for admin endpoints" || print_result 1 "User role returns 403 for admin endpoints"
else
  echo "Skipping test - no user token"
  print_result 1 "User role returns 403 for admin endpoints"
fi

echo "=========================================="
echo "  ADMIN RECIPE ENDPOINTS (with auth)"
echo "=========================================="

echo ""
echo "------------------------------------------"
echo "Test 12: List All Recipes (GET /api/admin/recipes)"
echo "------------------------------------------"
if [ -n "$admin_token" ]; then
  response=$(curl -s -w "\n%{http_code}" "$BASE_URL/api/admin/recipes" \
    -H "Authorization: Bearer $admin_token")
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 200 ] && print_result 0 "List all recipes" || print_result 1 "List all recipes"
else
  echo "Skipping test - no admin token"
  print_result 1 "List all recipes"
fi

echo "------------------------------------------"
echo "Test 10: Get Single Recipe by ID (GET /api/admin/recipes/1)"
echo "------------------------------------------"
if [ -n "$admin_token" ]; then
  response=$(curl -s -w "\n%{http_code}" "$BASE_URL/api/admin/recipes/1" \
    -H "Authorization: Bearer $admin_token")
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 200 ] && print_result 0 "Get recipe by ID" || print_result 1 "Get recipe by ID"
else
  echo "Skipping test - no admin token"
  print_result 1 "Get recipe by ID"
fi

echo "------------------------------------------"
echo "Test 11: Get Non-existent Recipe (GET /api/admin/recipes/99999)"
echo "------------------------------------------"
if [ -n "$admin_token" ]; then
  response=$(curl -s -w "\n%{http_code}" "$BASE_URL/api/admin/recipes/99999" \
    -H "Authorization: Bearer $admin_token")
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 404 ] && print_result 0 "Get non-existent recipe returns 404" || print_result 1 "Get non-existent recipe returns 404"
else
  echo "Skipping test - no admin token"
  print_result 1 "Get non-existent recipe returns 404"
fi

echo "------------------------------------------"
echo "Test 12: Create New Recipe (POST /api/admin/recipes)"
echo "------------------------------------------"
if [ -n "$admin_token" ]; then
  response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/admin/recipes" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $admin_token" \
    -d '{
    "name": "Grilled Cheese Sandwich",
    "description": "A classic comfort food",
    "ingredients": [
      {"name": "Bread", "quantity": "2 slices"},
      {"name": "Cheese", "quantity": "2 slices"},
      {"name": "Butter", "quantity": "1 tbsp"}
    ],
    "steps": [
      {"step": 1, "instruction": "Butter one side of each bread slice"},
      {"step": 2, "instruction": "Place cheese between bread slices, butter side out"},
      {"step": 3, "instruction": "Grill on medium heat until golden brown"},
      {"step": 4, "instruction": "Flip and grill other side"}
    ]
  }')
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 201 ] && print_result 0 "Create new recipe" || print_result 1 "Create new recipe"
else
  echo "Skipping test - no admin token"
  print_result 1 "Create new recipe"
fi

echo "------------------------------------------"
echo "Test 13: Create Recipe Without Name (POST - validation error)"
echo "------------------------------------------"
if [ -n "$admin_token" ]; then
  response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/admin/recipes" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $admin_token" \
    -d '{
    "description": "Missing name field"
  }')
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 400 ] && print_result 0 "Create recipe without name returns 400" || print_result 1 "Create recipe without name returns 400"
else
  echo "Skipping test - no admin token"
  print_result 1 "Create recipe without name returns 400"
fi

echo "------------------------------------------"
echo "Test 14: Create Recipe Without Ingredients (POST - validation error)"
echo "------------------------------------------"
if [ -n "$admin_token" ]; then
  response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/admin/recipes" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $admin_token" \
    -d '{
    "name": "Test Recipe",
    "description": "Missing ingredients"
  }')
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 400 ] && print_result 0 "Create recipe without ingredients returns 400" || print_result 1 "Create recipe without ingredients returns 400"
else
  echo "Skipping test - no admin token"
  print_result 1 "Create recipe without ingredients returns 400"
fi

echo "------------------------------------------"
echo "Test 15: Disable a Recipe (PATCH /api/admin/recipes/1/toggle)"
echo "------------------------------------------"
if [ -n "$admin_token" ]; then
  response=$(curl -s -w "\n%{http_code}" -X PATCH "$BASE_URL/api/admin/recipes/1/toggle" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $admin_token" \
    -d '{"enabled": false}')
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 200 ] && print_result 0 "Disable recipe" || print_result 1 "Disable recipe"
else
  echo "Skipping test - no admin token"
  print_result 1 "Disable recipe"
fi

echo "------------------------------------------"
echo "Test 16: Enable a Recipe (PATCH /api/admin/recipes/1/toggle)"
echo "------------------------------------------"
if [ -n "$admin_token" ]; then
  response=$(curl -s -w "\n%{http_code}" -X PATCH "$BASE_URL/api/admin/recipes/1/toggle" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $admin_token" \
    -d '{"enabled": true}')
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 200 ] && print_result 0 "Enable recipe" || print_result 1 "Enable recipe"
else
  echo "Skipping test - no admin token"
  print_result 1 "Enable recipe"
fi

echo "------------------------------------------"
echo "Test 17: Toggle Non-existent Recipe (PATCH /api/admin/recipes/99999/toggle)"
echo "------------------------------------------"
if [ -n "$admin_token" ]; then
  response=$(curl -s -w "\n%{http_code}" -X PATCH "$BASE_URL/api/admin/recipes/99999/toggle" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $admin_token" \
    -d '{"enabled": false}')
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 404 ] && print_result 0 "Toggle non-existent recipe returns 404" || print_result 1 "Toggle non-existent recipe returns 404"
else
  echo "Skipping test - no admin token"
  print_result 1 "Toggle non-existent recipe returns 404"
fi

echo "------------------------------------------"
echo "Test 18: Update Recipe (PUT /api/admin/recipes/1)"
echo "------------------------------------------"
if [ -n "$admin_token" ]; then
  response=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/api/admin/recipes/1" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $admin_token" \
    -d '{
    "name": "Classic Pancakes Deluxe",
    "description": "Updated fluffy pancakes recipe"
  }')
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 200 ] && print_result 0 "Update recipe" || print_result 1 "Update recipe"
else
  echo "Skipping test - no admin token"
  print_result 1 "Update recipe"
fi

echo "------------------------------------------"
echo "Test 19: Update Non-existent Recipe (PUT /api/admin/recipes/99999)"
echo "------------------------------------------"
if [ -n "$admin_token" ]; then
  response=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/api/admin/recipes/99999" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $admin_token" \
    -d '{"name": "Non-existent Recipe"}')
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 404 ] && print_result 0 "Update non-existent recipe returns 404" || print_result 1 "Update non-existent recipe returns 404"
else
  echo "Skipping test - no admin token"
  print_result 1 "Update non-existent recipe returns 404"
fi

echo "------------------------------------------"
echo "Test 20: Create Another Recipe for Delete Test (POST /api/admin/recipes)"
echo "------------------------------------------"
if [ -n "$admin_token" ]; then
  response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/admin/recipes" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $admin_token" \
    -d '{
    "name": "Recipe to Delete",
    "description": "This will be deleted",
    "ingredients": [
      {"name": "Test Ingredient", "quantity": "1"}
    ],
    "steps": [
      {"step": 1, "instruction": "Test step"}
    ]
  }')
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  # Extract the ID from the response for the delete test
  delete_id=$(echo "$body" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
  echo "Created recipe ID for deletion: $delete_id"
  [ "$http_code" -eq 201 ] && print_result 0 "Create recipe for delete test" || print_result 1 "Create recipe for delete test"
else
  echo "Skipping test - no admin token"
  print_result 1 "Create recipe for delete test"
fi

echo "------------------------------------------"
echo "Test 21: Delete Recipe (DELETE /api/admin/recipes/{id})"
echo "------------------------------------------"
if [ -n "$admin_token" ] && [ -n "$delete_id" ]; then
  response=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE_URL/api/admin/recipes/$delete_id" \
    -H "Authorization: Bearer $admin_token")
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 200 ] && print_result 0 "Delete recipe" || print_result 1 "Delete recipe"
else
  echo "Skipping delete test - no admin token or recipe ID available"
  print_result 1 "Delete recipe"
fi

echo "------------------------------------------"
echo "Test 22: Delete Non-existent Recipe (DELETE /api/admin/recipes/99999)"
echo "------------------------------------------"
if [ -n "$admin_token" ]; then
  response=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE_URL/api/admin/recipes/99999" \
    -H "Authorization: Bearer $admin_token")
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 404 ] && print_result 0 "Delete non-existent recipe returns 404" || print_result 1 "Delete non-existent recipe returns 404"
else
  echo "Skipping test - no admin token"
  print_result 1 "Delete non-existent recipe returns 404"
fi

echo "------------------------------------------"
echo "Test 23: Verify List Shows All Recipes After Changes"
echo "------------------------------------------"
if [ -n "$admin_token" ]; then
  response=$(curl -s -w "\n%{http_code}" "$BASE_URL/api/admin/recipes" \
    -H "Authorization: Bearer $admin_token")
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 200 ] && print_result 0 "Final list all recipes" || print_result 1 "Final list all recipes"
else
  echo "Skipping test - no admin token"
  print_result 1 "Final list all recipes"
fi

echo "=========================================="
echo "  ADMIN VENDING MACHINE ENDPOINTS"
echo "=========================================="

echo ""
echo "------------------------------------------"
echo "Test 24: List All Vending Machines (GET /api/admin/vending-machines)"
echo "------------------------------------------"
if [ -n "$admin_token" ]; then
  response=$(curl -s -w "\n%{http_code}" "$BASE_URL/api/admin/vending-machines" \
    -H "Authorization: Bearer $admin_token")
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  machine_id=$(echo "$body" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
  echo "Selected machine ID: $machine_id"
  [ "$http_code" -eq 200 ] && print_result 0 "List all vending machines" || print_result 1 "List all vending machines"
else
  echo "Skipping test - no admin token"
  print_result 1 "List all vending machines"
fi

echo "------------------------------------------"
echo "Test 25: Get Single Vending Machine (GET /api/admin/vending-machines/1)"
echo "------------------------------------------"
if [ -n "$admin_token" ]; then
  response=$(curl -s -w "\n%{http_code}" "$BASE_URL/api/admin/vending-machines/1" \
    -H "Authorization: Bearer $admin_token")
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 200 ] && print_result 0 "Get vending machine by ID" || print_result 1 "Get vending machine by ID"
else
  echo "Skipping test - no admin token"
  print_result 1 "Get vending machine by ID"
fi

echo "------------------------------------------"
echo "Test 26: Create New Vending Machine (POST /api/admin/vending-machines)"
echo "------------------------------------------"
if [ -n "$admin_token" ]; then
  response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/admin/vending-machines" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $admin_token" \
    -d '{"name": "Test Machine", "location": "Test Location"}')
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  new_machine_id=$(echo "$body" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
  echo "Created machine ID: $new_machine_id"
  [ "$http_code" -eq 201 ] && print_result 0 "Create vending machine" || print_result 1 "Create vending machine"
else
  echo "Skipping test - no admin token"
  print_result 1 "Create vending machine"
fi

echo "------------------------------------------"
echo "Test 27: Update Vending Machine (PUT /api/admin/vending-machines/{id})"
echo "------------------------------------------"
if [ -n "$admin_token" ] && [ -n "$new_machine_id" ]; then
  response=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/api/admin/vending-machines/$new_machine_id" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $admin_token" \
    -d '{"name": "Updated Test Machine", "location": "Updated Location"}')
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 200 ] && print_result 0 "Update vending machine" || print_result 1 "Update vending machine"
else
  echo "Skipping test - no admin token or machine ID"
  print_result 1 "Update vending machine"
fi

echo "------------------------------------------"
echo "Test 28: Delete Vending Machine (DELETE /api/admin/vending-machines/{id})"
echo "------------------------------------------"
if [ -n "$admin_token" ] && [ -n "$new_machine_id" ]; then
  response=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE_URL/api/admin/vending-machines/$new_machine_id" \
    -H "Authorization: Bearer $admin_token")
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 200 ] && print_result 0 "Delete vending machine" || print_result 1 "Delete vending machine"
else
  echo "Skipping test - no admin token or machine ID"
  print_result 1 "Delete vending machine"
fi

echo "=========================================="
echo "  USER ENDPOINTS (with auth)"
echo "=========================================="

echo ""
echo "------------------------------------------"
echo "Test 29: Access User Endpoint Without Token (should fail)"
echo "------------------------------------------"
response=$(curl -s -w "\n%{http_code}" "$BASE_URL/api/user/recipes")
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')
echo "Response: $body"
echo "HTTP Status: $http_code"
[ "$http_code" -eq 401 ] && print_result 0 "User endpoint requires auth" || print_result 1 "User endpoint requires auth"

echo "------------------------------------------"
echo "Test 30: List Enabled Recipes (GET /api/user/recipes)"
echo "------------------------------------------"
if [ -n "$user_token" ]; then
  response=$(curl -s -w "\n%{http_code}" "$BASE_URL/api/user/recipes" \
    -H "Authorization: Bearer $user_token")
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  user_recipe_id=$(echo "$body" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
  echo "Selected enabled recipe ID: $user_recipe_id"
  [ "$http_code" -eq 200 ] && print_result 0 "List enabled recipes" || print_result 1 "List enabled recipes"
else
  echo "Skipping test - no user token"
  print_result 1 "List enabled recipes"
fi

echo "------------------------------------------"
echo "Test 31: List Vending Machines (GET /api/user/vending-machines)"
echo "------------------------------------------"
if [ -n "$user_token" ]; then
  response=$(curl -s -w "\n%{http_code}" "$BASE_URL/api/user/vending-machines" \
    -H "Authorization: Bearer $user_token")
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  user_machine_id=$(echo "$body" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
  user_machine_id_secondary=$(echo "$body" | grep -o '"id":"[^"]*"' | head -2 | tail -1 | cut -d'"' -f4)
  echo "Selected machine ID: $user_machine_id"
  echo "Secondary machine ID: $user_machine_id_secondary"
  [ "$http_code" -eq 200 ] && print_result 0 "List vending machines" || print_result 1 "List vending machines"
else
  echo "Skipping test - no user token"
  print_result 1 "List vending machines"
fi

echo "------------------------------------------"
echo "Test 32: Get Profile (GET /api/user/profile)"
echo "------------------------------------------"
if [ -n "$user_token" ]; then
  response=$(curl -s -w "\n%{http_code}" "$BASE_URL/api/user/profile" \
    -H "Authorization: Bearer $user_token")
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 200 ] && print_result 0 "Get profile" || print_result 1 "Get profile"
else
  echo "Skipping test - no user token"
  print_result 1 "Get profile"
fi

echo "------------------------------------------"
echo "Test 33: Update Profile (PUT /api/user/profile)"
echo "------------------------------------------"
if [ -n "$user_token" ]; then
  response=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/api/user/profile" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $user_token" \
    -d '{"name": "Updated User", "phone": "+10000000999"}')
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 200 ] && print_result 0 "Update profile" || print_result 1 "Update profile"
else
  echo "Skipping test - no user token"
  print_result 1 "Update profile"
fi

echo "------------------------------------------"
echo "Test 34: Create Order (POST /api/user/orders)"
echo "------------------------------------------"
order_machine_id=${user_machine_id_secondary:-$user_machine_id}
if [ -n "$user_token" ] && [ -n "$user_recipe_id" ] && [ -n "$order_machine_id" ]; then
  response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/user/orders" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $user_token" \
    -d "{\"recipeId\": \"$user_recipe_id\", \"machineId\": \"$order_machine_id\"}")
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  order_id=$(echo "$body" | grep -o '"order":{[^}]*"id":"[^"]*"' | head -1 | cut -d'"' -f4)
  echo "Created order ID: $order_id"
  [ "$http_code" -eq 201 ] && print_result 0 "Create order" || print_result 1 "Create order"
else
  echo "Skipping test - missing tokens or IDs"
  print_result 1 "Create order"
fi

echo "------------------------------------------"
echo "Test 35: List Orders (GET /api/user/orders)"
echo "------------------------------------------"
if [ -n "$user_token" ]; then
  response=$(curl -s -w "\n%{http_code}" "$BASE_URL/api/user/orders" \
    -H "Authorization: Bearer $user_token")
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 200 ] && print_result 0 "List orders" || print_result 1 "List orders"
else
  echo "Skipping test - no user token"
  print_result 1 "List orders"
fi

echo "------------------------------------------"
echo "Test 36: Get Order Details (GET /api/user/orders/{id})"
echo "------------------------------------------"
if [ -n "$user_token" ] && [ -n "$order_id" ]; then
  response=$(curl -s -w "\n%{http_code}" "$BASE_URL/api/user/orders/$order_id" \
    -H "Authorization: Bearer $user_token")
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 200 ] && print_result 0 "Get order details" || print_result 1 "Get order details"
else
  echo "Skipping test - no order ID"
  print_result 1 "Get order details"
fi

echo "------------------------------------------"
echo "Test 37: Start Dish (POST /api/user/dishes)"
echo "------------------------------------------"
if [ -n "$user_token" ] && [ -n "$user_recipe_id" ] && [ -n "$user_machine_id" ]; then
  response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/user/dishes" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $user_token" \
    -d "{\"recipeId\": \"$user_recipe_id\", \"machineId\": \"$user_machine_id\"}")
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  dish_id=$(echo "$body" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
  echo "Started dish ID: $dish_id"
  [ "$http_code" -eq 201 ] && print_result 0 "Start dish" || print_result 1 "Start dish"
else
  echo "Skipping start dish test - missing tokens or IDs"
  print_result 1 "Start dish"
fi

echo "------------------------------------------"
echo "Test 38: Start Dish on Busy Machine (should fail)"
echo "------------------------------------------"
if [ -n "$user_token" ] && [ -n "$user_recipe_id" ] && [ -n "$user_machine_id" ]; then
  response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/user/dishes" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $user_token" \
    -d "{\"recipeId\": \"$user_recipe_id\", \"machineId\": \"$user_machine_id\"}")
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 409 ] && print_result 0 "Machine busy returns 409" || print_result 1 "Machine busy returns 409"
else
  echo "Skipping test - missing tokens or IDs"
  print_result 1 "Machine busy returns 409"
fi

echo "------------------------------------------"
echo "Test 39: Get Dish Status (GET /api/user/dishes/{id})"
echo "------------------------------------------"
if [ -n "$user_token" ] && [ -n "$dish_id" ]; then
  response=$(curl -s -w "\n%{http_code}" "$BASE_URL/api/user/dishes/$dish_id" \
    -H "Authorization: Bearer $user_token")
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 200 ] && print_result 0 "Get dish status" || print_result 1 "Get dish status"
else
  echo "Skipping dish status test - no dish ID"
  print_result 1 "Get dish status"
fi

echo "------------------------------------------"
echo "Test 40: Cancel Dish (PATCH /api/user/dishes/{id}/cancel)"
echo "------------------------------------------"
if [ -n "$user_token" ] && [ -n "$dish_id" ]; then
  response=$(curl -s -w "\n%{http_code}" -X PATCH "$BASE_URL/api/user/dishes/$dish_id/cancel" \
    -H "Authorization: Bearer $user_token")
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 200 ] && print_result 0 "Cancel dish" || print_result 1 "Cancel dish"
else
  echo "Skipping cancel test - no dish ID"
  print_result 1 "Cancel dish"
fi

echo "------------------------------------------"
echo "Test 41: Start Dish Without MachineId (should fail)"
echo "------------------------------------------"
if [ -n "$user_token" ] && [ -n "$user_recipe_id" ]; then
  response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/user/dishes" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $user_token" \
    -d "{\"recipeId\": \"$user_recipe_id\"}")
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 400 ] && print_result 0 "Missing machineId returns 400" || print_result 1 "Missing machineId returns 400"
else
  echo "Skipping test - missing tokens or IDs"
  print_result 1 "Missing machineId returns 400"
fi

echo "------------------------------------------"
echo "Test 42: Start Dish With Invalid Machine (should fail)"
echo "------------------------------------------"
if [ -n "$user_token" ] && [ -n "$user_recipe_id" ]; then
  response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/user/dishes" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $user_token" \
    -d '{"recipeId": "1", "machineId": "99999"}')
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 404 ] && print_result 0 "Invalid machine returns 404" || print_result 1 "Invalid machine returns 404"
else
  echo "Skipping test - missing tokens"
  print_result 1 "Invalid machine returns 404"
fi

echo "=========================================="
echo "  LOGOUT TESTS"
echo "=========================================="

echo ""
echo "------------------------------------------"
echo "Test 43: Logout Admin (POST /api/auth/logout)"
echo "------------------------------------------"
if [ -n "$admin_token" ]; then
  response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/auth/logout" \
    -H "Authorization: Bearer $admin_token")
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 200 ] && print_result 0 "Admin logout" || print_result 1 "Admin logout"
else
  echo "Skipping test - no admin token"
  print_result 1 "Admin logout"
fi

echo "------------------------------------------"
echo "Test 44: Access Admin After Logout (should fail)"
echo "------------------------------------------"
if [ -n "$admin_token" ]; then
  response=$(curl -s -w "\n%{http_code}" "$BASE_URL/api/admin/recipes" \
    -H "Authorization: Bearer $admin_token")
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  echo "Response: $body"
  echo "HTTP Status: $http_code"
  [ "$http_code" -eq 401 ] && print_result 0 "Token invalidated after logout" || print_result 1 "Token invalidated after logout"
else
  echo "Skipping test - no admin token"
  print_result 1 "Token invalidated after logout"
fi

echo "------------------------------------------"
echo "Test 45: 404 for Non-existent Endpoint"
echo "------------------------------------------"
response=$(curl -s -w "\n%{http_code}" "$BASE_URL/api/nonexistent")
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')
echo "Response: $body"
echo "HTTP Status: $http_code"
[ "$http_code" -eq 404 ] && print_result 0 "Non-existent endpoint returns 404" || print_result 1 "Non-existent endpoint returns 404"

echo "=========================================="
echo "  TEST SUITE COMPLETED"
echo "=========================================="

