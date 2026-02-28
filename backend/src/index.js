const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON bodies
app.use(express.json());

// Import routes
const adminRoutes = require('./routes/admin');
const userRoutes = require('./routes/user');
const authRoutes = require('./routes/auth');

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/user', userRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Autocook API',
    version: '1.0.0',
    endpoints: {
      auth: {
        'POST /api/auth/login': 'Login and get token',
        'POST /api/auth/logout': 'Logout and invalidate token',
        'GET /api/auth/me': 'Get current user info',
        'POST /api/auth/request-reset': 'Request OTP for password reset',
        'POST /api/auth/reset-password': 'Reset password with OTP'
      },
      admin: {
        'GET /api/admin/recipes': 'List all recipes (requires admin)',
        'GET /api/admin/recipes/:id': 'Get a single recipe (requires admin)',
        'POST /api/admin/recipes': 'Create a new recipe (requires admin)',
        'PUT /api/admin/recipes/:id': 'Update a recipe (requires admin)',
        'PATCH /api/admin/recipes/:id/toggle': 'Enable/disable a recipe (requires admin)',
        'DELETE /api/admin/recipes/:id': 'Delete a recipe (requires admin)',
        'GET /api/admin/vending-machines': 'List all vending machines (requires admin)',
        'POST /api/admin/vending-machines': 'Create vending machine (requires admin)',
        'PUT /api/admin/vending-machines/:id': 'Update vending machine (requires admin)',
        'DELETE /api/admin/vending-machines/:id': 'Delete vending machine (requires admin)'
      },
      user: {
        'GET /api/user/recipes': 'List enabled recipes (requires auth)',
        'GET /api/user/vending-machines': 'List vending machines (requires auth)',
        'POST /api/user/dishes': 'Start dish execution (requires auth)',
        'GET /api/user/dishes/:id': 'Get live dish status (requires auth)',
        'PATCH /api/user/dishes/:id/cancel': 'Cancel dish if before midpoint (requires auth)',
        'POST /api/user/orders': 'Place order (requires auth)',
        'GET /api/user/orders': 'List order history (requires auth)',
        'GET /api/user/orders/:id': 'Get order details (requires auth)',
        'GET /api/user/profile': 'Get profile (requires auth)',
        'PUT /api/user/profile': 'Update profile (requires auth)'
      }
    }
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: err.message
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Autocook API server running on port ${PORT}`);
  console.log(`Visit http://localhost:${PORT} for API documentation`);
});

module.exports = app;
