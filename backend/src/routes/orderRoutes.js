const express = require('express');
const orderController = require('../controllers/orderController');
const { verifyToken, verifyAdmin, verifyCustomer } = require('../middlewares/auth');
const { validateBody } = require('../middlewares/validate');
const { createOrderSchema, cancelOrderSchema, updateOrderStatusSchema } = require('../validators');

const router = express.Router();

router.post('/webhook/paystack', (req, res, next) => {
  try {
    req.body = JSON.parse(req.body.toString());
    next();
  } catch {
    next();
  }
}, orderController.paystackWebhook);

router.get('/verify-payment', verifyToken, orderController.verifyPayment);

router.post('/', verifyToken, verifyCustomer, validateBody(createOrderSchema), orderController.createOrder);
router.get('/my-orders', verifyToken, verifyCustomer, orderController.getMyOrders);
router.get('/dashboard/stats', verifyToken, verifyAdmin, orderController.getDashboardStats);
router.get('/admin/all', verifyToken, verifyAdmin, orderController.getAllOrders);
router.get('/:id', verifyToken, orderController.getOrderById);
router.patch('/cancel/:id', verifyToken, validateBody(cancelOrderSchema), orderController.cancelOrder);
router.patch(
  '/status/:id',
  verifyToken,
  verifyAdmin,
  validateBody(updateOrderStatusSchema),
  orderController.updateOrderStatus
);

module.exports = router;
