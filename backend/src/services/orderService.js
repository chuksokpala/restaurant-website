const { Order, Menu, User } = require('../models');
const AppError = require('../utils/AppError');
const { ORDER_STATUSES, PAYMENT_STATUSES, DELIVERY_FEE } = require('../utils/constants');
const { validateTransition } = require('../helpers/orderStatusHelper');
const { reduceStock } = require('./menuService');
const { initializePayment, verifyPayment, generateReference } = require('./paystackService');
const { sendReceiptEmail } = require('./emailService');

const buildOrderItems = async (items) => {
  const orderItems = [];
  let subtotal = 0;

  for (const item of items) {
    const menu = await Menu.findById(item.menu);
    if (!menu) throw new AppError(`Menu item not found: ${item.menu}`, 404);
    if (!menu.available || menu.stockQuantity < item.quantity) {
      throw new AppError(`${menu.title} is unavailable or insufficient stock`, 400);
    }

    const itemTotal = menu.price * item.quantity;
    subtotal += itemTotal;
    orderItems.push({
      menu: menu._id,
      quantity: item.quantity,
      price: menu.price,
      title: menu.title,
    });
  }

  return { orderItems, subtotal };
};

const createOrder = async (userId, { items, deliveryAddress, phone, deliveryInstructions }) => {
  const { orderItems, subtotal } = await buildOrderItems(items);
  const deliveryFee = DELIVERY_FEE;
  const total = subtotal + deliveryFee;
  const paymentReference = generateReference();

  const order = await Order.create({
    user: userId,
    items: orderItems,
    subtotal,
    deliveryFee,
    total,
    deliveryAddress,
    phone,
    deliveryInstructions: deliveryInstructions || null,
    paymentReference,
    paymentStatus: PAYMENT_STATUSES.PENDING,
    orderStatus: ORDER_STATUSES.PENDING,
  });

  const user = await User.findById(userId);
  const payment = await initializePayment({
    email: user.email,
    amount: total,
    reference: paymentReference,
    metadata: { orderId: order._id.toString(), userId: userId.toString() },
  });

  return { order, payment };
};

const verifyAndCompletePayment = async (reference) => {
  const paymentData = await verifyPayment(reference);
  const order = await Order.findOne({ paymentReference: reference });

  if (!order) throw new AppError('Order not found for this payment', 404);

  if (order.paymentStatus === PAYMENT_STATUSES.PAID) {
    return order;
  }

  if (paymentData.status !== 'success') {
    order.paymentStatus = PAYMENT_STATUSES.FAILED;
    await order.save();
    throw new AppError('Payment verification failed', 400);
  }

  for (const item of order.items) {
    await reduceStock(item.menu, item.quantity);
  }

  order.paymentStatus = PAYMENT_STATUSES.PAID;
  order.orderStatus = ORDER_STATUSES.PAID;
  await order.save();

  const user = await User.findById(order.user);
  try {
    await sendReceiptEmail(order, user);
  } catch (err) {
    console.error('Failed to send receipt email:', err.message);
  }

  return order;
};

const handleWebhook = async (event) => {
  if (event.event === 'charge.success') {
    const reference = event.data.reference;
    return verifyAndCompletePayment(reference);
  }
};

const getMyOrders = async (userId, page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  const [orders, total] = await Promise.all([
    Order.find({ user: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('items.menu', 'title image'),
    Order.countDocuments({ user: userId }),
  ]);
  return { orders, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
};

const getOrderById = async (orderId, userId, isAdmin = false) => {
  const order = await Order.findById(orderId)
    .populate('user', 'name email phone')
    .populate('items.menu', 'title image price');

  if (!order) throw new AppError('Order not found', 404);
  if (!isAdmin && order.user._id.toString() !== userId.toString()) {
    throw new AppError('Not authorized to view this order', 403);
  }
  return order;
};

const cancelOrder = async (orderId, userId, cancelReason, isAdmin = false) => {
  const order = await Order.findById(orderId);
  if (!order) throw new AppError('Order not found', 404);

  if (!isAdmin && order.user.toString() !== userId.toString()) {
    throw new AppError('Not authorized to cancel this order', 403);
  }

  if (order.orderStatus !== ORDER_STATUSES.PENDING) {
    throw new AppError('Only unpaid pending orders can be cancelled', 400);
  }

  validateTransition(order.orderStatus, ORDER_STATUSES.CANCELLED);
  order.orderStatus = ORDER_STATUSES.CANCELLED;
  order.cancelReason = cancelReason;
  await order.save();
  return order;
};

const updateOrderStatus = async (orderId, newStatus) => {
  const order = await Order.findById(orderId);
  if (!order) throw new AppError('Order not found', 404);

  validateTransition(order.orderStatus, newStatus);
  order.orderStatus = newStatus;
  await order.save();
  return order;
};

const getAllOrders = async (filters = {}, page = 1, limit = 20) => {
  const query = {};
  if (filters.orderStatus) query.orderStatus = filters.orderStatus;
  if (filters.paymentStatus) query.paymentStatus = filters.paymentStatus;

  const skip = (page - 1) * limit;
  const [orders, total] = await Promise.all([
    Order.find(query)
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Order.countDocuments(query),
  ]);

  return { orders, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
};

const getDashboardStats = async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [
    totalRevenue,
    todayOrders,
    pendingOrders,
    completedOrders,
    cancelledOrders,
    recentOrders,
    recentCustomers,
    orderStatusBreakdown,
  ] = await Promise.all([
    Order.aggregate([
      { $match: { paymentStatus: PAYMENT_STATUSES.PAID } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]),
    Order.countDocuments({ createdAt: { $gte: today } }),
    Order.countDocuments({ orderStatus: ORDER_STATUSES.PENDING }),
    Order.countDocuments({ orderStatus: ORDER_STATUSES.COMPLETED }),
    Order.countDocuments({ orderStatus: ORDER_STATUSES.CANCELLED }),
    Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5),
    User.find({ role: 'customer' }).sort({ createdAt: -1 }).limit(5),
    Order.aggregate([
      { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
    ]),
  ]);

  const monthlyRevenue = await Order.aggregate([
    {
      $match: {
        paymentStatus: PAYMENT_STATUSES.PAID,
        createdAt: { $gte: new Date(today.getFullYear(), today.getMonth(), 1) },
      },
    },
    { $group: { _id: { $dayOfMonth: '$createdAt' }, revenue: { $sum: '$total' } } },
    { $sort: { _id: 1 } },
  ]);

  return {
    totalRevenue: totalRevenue[0]?.total || 0,
    todayOrders,
    pendingOrders,
    completedOrders,
    cancelledOrders,
    recentOrders,
    recentCustomers,
    orderStatusBreakdown,
    monthlyRevenue,
  };
};

module.exports = {
  createOrder,
  verifyAndCompletePayment,
  handleWebhook,
  getMyOrders,
  getOrderById,
  cancelOrder,
  updateOrderStatus,
  getAllOrders,
  getDashboardStats,
};
