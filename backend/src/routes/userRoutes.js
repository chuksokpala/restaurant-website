const express = require('express');
const userController = require('../controllers/userController');
const { verifyToken, verifyAdmin } = require('../middlewares/auth');

const router = express.Router();

router.get('/customers', verifyToken, verifyAdmin, userController.getAllCustomers);

module.exports = router;
