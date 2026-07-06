const reviewService = require('../services/reviewService');
const { sendSuccess } = require('../utils/response');

const createReview = async (req, res, next) => {
  try {
    const review = await reviewService.createReview(req.user._id, req.validated);
    sendSuccess(res, 'Review created', review, 201);
  } catch (error) {
    next(error);
  }
};

const getReviewsByMenu = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const result = await reviewService.getReviewsByMenu(req.params.menuId, page, limit);
    sendSuccess(res, 'Reviews retrieved', result.reviews, 200, result.pagination);
  } catch (error) {
    next(error);
  }
};

const updateReview = async (req, res, next) => {
  try {
    const review = await reviewService.updateReview(req.params.id, req.user._id, req.validated);
    sendSuccess(res, 'Review updated', review);
  } catch (error) {
    next(error);
  }
};

const deleteReview = async (req, res, next) => {
  try {
    const isAdmin = req.user.role === 'admin';
    await reviewService.deleteReview(req.params.id, req.user._id, isAdmin);
    sendSuccess(res, 'Review deleted');
  } catch (error) {
    next(error);
  }
};

const getAllReviews = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const result = await reviewService.getAllReviews(page, limit);
    sendSuccess(res, 'Reviews retrieved', result.reviews, 200, result.pagination);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReview,
  getReviewsByMenu,
  updateReview,
  deleteReview,
  getAllReviews,
};
