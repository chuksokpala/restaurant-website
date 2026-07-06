const express = require('express');
const authController = require('../controllers/authController');
const { verifyToken } = require('../middlewares/auth');
const { validateBody } = require('../middlewares/validate');
const { registerSchema, loginSchema } = require('../validators');

const router = express.Router();

router.post('/register', validateBody(registerSchema), authController.register);
router.post('/login', validateBody(loginSchema), authController.login);
router.post('/logout', verifyToken, authController.logout);
router.post('/refresh', authController.refresh);
router.get('/profile', verifyToken, authController.getProfile);

module.exports = router;
