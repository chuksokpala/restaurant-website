const { Review, Menu } = require('../models');
const AppError = require('../utils/AppError');
const { updateMenuRating } = require('../helpers/ratingHelper');

const createReview = async (userId, { menu, rating, comment }) => {
  const menuItem = await Menu.findById(menu);
  if (!menuItem) throw new AppError('Menu item not found', 404);

  const existing = await Review.findOne({ user: userId, menu });
  if (existing) throw new AppError('You have already reviewed this item', 400);

  const review = await Review.create({ user: userId, menu, rating, comment });
  await updateMenuRating(menu);
  return review.populate('user', 'name avatar');
};

const getReviewsByMenu = async (menuId, page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  const [reviews, total] = await Promise.all([
    Review.find({ menu: menuId })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Review.countDocuments({ menu: menuId }),
  ]);
  return { reviews, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
};

const updateReview = async (reviewId, userId, data) => {
  const review = await Review.findById(reviewId);
  if (!review) throw new AppError('Review not found', 404);
  if (review.user.toString() !== userId.toString()) {
    throw new AppError('Not authorized to update this review', 403);
  }

  Object.assign(review, data);
  await review.save();
  await updateMenuRating(review.menu);
  return review.populate('user', 'name avatar');
};

const deleteReview = async (reviewId, userId, isAdmin = false) => {
  const review = await Review.findById(reviewId);
  if (!review) throw new AppError('Review not found', 404);
  if (!isAdmin && review.user.toString() !== userId.toString()) {
    throw new AppError('Not authorized to delete this review', 403);
  }

  const menuId = review.menu;
  await review.deleteOne();
  await updateMenuRating(menuId);
  return review;
};

const getAllReviews = async (page = 1, limit = 20) => {
  const skip = (page - 1) * limit;
  const [reviews, total] = await Promise.all([
    Review.find()
      .populate('user', 'name email')
      .populate('menu', 'title image')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Review.countDocuments(),
  ]);
  return { reviews, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
};

module.exports = {
  createReview,
  getReviewsByMenu,
  updateReview,
  deleteReview,
  getAllReviews,
};
