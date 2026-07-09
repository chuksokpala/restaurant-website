const express = require('express');
const contactController = require('../controllers/contactController');
const { verifyToken, verifyAdmin } = require('../middlewares/auth');
const { validateBody } = require('../middlewares/validate');
const { contactSchema, newsletterSchema } = require('../validators');

const router = express.Router();

router.post('/', validateBody(contactSchema), contactController.submitContact);
router.get('/', verifyToken, verifyAdmin, contactController.getContacts);
router.post('/newsletter', validateBody(newsletterSchema), contactController.subscribe);

module.exports = router;
