const express = require('express');
const reviewController = require('../controllers/reviewController');
const { verifyToken, verifyAdmin } = require('../middlewares/auth');
const { validateBody } = require('../middlewares/validate');
const { createReviewSchema, updateReviewSchema } = require('../validators');

const router = express.Router();

router.get('/admin/all', verifyToken, verifyAdmin, reviewController.getAllReviews);
router.get('/:menuId', reviewController.getReviewsByMenu);
router.post('/', verifyToken, validateBody(createReviewSchema), reviewController.createReview);
router.put('/:id', verifyToken, validateBody(updateReviewSchema), reviewController.updateReview);
router.delete('/:id', verifyToken, reviewController.deleteReview);

module.exports = router;
