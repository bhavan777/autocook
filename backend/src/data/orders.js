// Order data management - handles order records only

// In-memory storage for orders
let orders = [];

// Add a new order
function addOrder(order) {
  orders.push(order);
  return order;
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

module.exports = {
  addOrder,
  getAllOrders,
  getOrdersByUserId,
  getOrderById,
  updateOrderStatus
};

