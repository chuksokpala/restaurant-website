const express = require('express');
const authRoutes = require('./authRoutes');
const menuRoutes = require('./menuRoutes');
const orderRoutes = require('./orderRoutes');
const reviewRoutes = require('./reviewRoutes');
const userRoutes = require('./userRoutes');
const reservationRoutes = require('./reservationRoutes');
const contactRoutes = require('./contactRoutes');
const galleryRoutes = require('./galleryRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/menu', menuRoutes);
router.use('/orders', orderRoutes);
router.use('/reviews', reviewRoutes);
router.use('/users', userRoutes);
router.use('/reservations', reservationRoutes);
router.use('/contact', contactRoutes);
router.use('/gallery', galleryRoutes);

router.get('/health', (req, res) => {
  res.json({ success: true, message: 'Restaurant API is running' });
});

module.exports = router;
