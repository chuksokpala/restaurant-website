const express = require('express');
const userController = require('../controllers/userController');
const { verifyToken, verifyAdmin, verifyCustomer } = require('../middlewares/auth');
const { validateBody } = require('../middlewares/validate');
const { updateProfileSchema, addressSchema } = require('../validators');

const router = express.Router();

router.get('/customers', verifyToken, verifyAdmin, userController.getAllCustomers);

router.patch('/profile', verifyToken, validateBody(updateProfileSchema), userController.updateProfile);

router.get('/favourites', verifyToken, verifyCustomer, userController.getFavourites);
router.post('/favourites/:menuId', verifyToken, verifyCustomer, userController.toggleFavourite);

router.get('/addresses', verifyToken, verifyCustomer, userController.getAddresses);
router.post('/addresses', verifyToken, verifyCustomer, validateBody(addressSchema), userController.addAddress);
router.delete('/addresses/:addressId', verifyToken, verifyCustomer, userController.deleteAddress);

module.exports = router;
