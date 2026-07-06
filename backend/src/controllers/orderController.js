const orderService = require('../services/orderService');
const { verifyWebhookSignature } = require('../services/paystackService');
const { sendSuccess } = require('../utils/response');
const AppError = require('../utils/AppError');

const createOrder = async (req, res, next) => {
  try {
    const result = await orderService.createOrder(req.user._id, req.validated);
    sendSuccess(res, 'Order created. Proceed to payment.', result, 201);
  } catch (error) {
    next(error);
  }
};

const verifyPayment = async (req, res, next) => {
  try {
    const { reference } = req.query;
    if (!reference) throw new AppError('Payment reference is required', 400);
    const order = await orderService.verifyAndCompletePayment(reference);
    sendSuccess(res, 'Payment verified successfully', order);
  } catch (error) {
    next(error);
  }
};

const paystackWebhook = async (req, res, next) => {
  try {
    const signature = req.headers['x-paystack-signature'];
    if (!verifyWebhookSignature(req.body, signature)) {
      throw new AppError('Invalid webhook signature', 400);
    }
    await orderService.handleWebhook(req.body);
    res.status(200).json({ received: true });
  } catch (error) {
    next(error);
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const result = await orderService.getMyOrders(req.user._id, page, limit);
    sendSuccess(res, 'Orders retrieved', result.orders, 200, result.pagination);
  } catch (error) {
    next(error);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const order = await orderService.getOrderById(req.params.id, req.user._id, isAdmin);
    sendSuccess(res, 'Order retrieved', order);
  } catch (error) {
    next(error);
  }
};

const cancelOrder = async (req, res, next) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const order = await orderService.cancelOrder(
      req.params.id,
      req.user._id,
      req.validated.cancelReason,
      isAdmin
    );
    sendSuccess(res, 'Order cancelled', order);
  } catch (error) {
    next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const order = await orderService.updateOrderStatus(req.params.id, req.validated.orderStatus);
    sendSuccess(res, 'Order status updated', order);
  } catch (error) {
    next(error);
  }
};

const getAllOrders = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const result = await orderService.getAllOrders(req.query, page, limit);
    sendSuccess(res, 'Orders retrieved', result.orders, 200, result.pagination);
  } catch (error) {
    next(error);
  }
};

const getDashboardStats = async (req, res, next) => {
  try {
    const stats = await orderService.getDashboardStats();
    sendSuccess(res, 'Dashboard stats retrieved', stats);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  verifyPayment,
  paystackWebhook,
  getMyOrders,
  getOrderById,
  cancelOrder,
  updateOrderStatus,
  getAllOrders,
  getDashboardStats,
};
