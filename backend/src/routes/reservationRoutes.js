const express = require('express');
const reservationController = require('../controllers/reservationController');
const { verifyToken, verifyAdmin, optionalAuth } = require('../middlewares/auth');
const { validateBody } = require('../middlewares/validate');
const { createReservationSchema, updateReservationStatusSchema } = require('../validators');

const router = express.Router();

router.post('/', optionalAuth, validateBody(createReservationSchema), reservationController.createReservation);
router.get('/my', verifyToken, reservationController.getMyReservations);
router.get('/stats', verifyToken, verifyAdmin, reservationController.getStats);
router.get('/', verifyToken, verifyAdmin, reservationController.getAllReservations);
router.patch(
  '/:id/status',
  verifyToken,
  verifyAdmin,
  validateBody(updateReservationStatusSchema),
  reservationController.updateStatus
);

module.exports = router;
