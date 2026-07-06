const mongoose = require('mongoose');
const { MENU_CATEGORIES } = require('../utils/constants');

const menuSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: MENU_CATEGORIES,
    },
    image: {
      url: { type: String, default: null },
      publicId: { type: String, default: null },
    },
    available: {
      type: Boolean,
      default: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    bestSeller: {
      type: Boolean,
      default: false,
    },
    stockQuantity: {
      type: Number,
      required: [true, 'Stock quantity is required'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    ratingAverage: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    ratingCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

menuSchema.index({ title: 'text', description: 'text' });
menuSchema.index({ category: 1 });
menuSchema.index({ featured: 1 });
menuSchema.index({ bestSeller: 1 });
menuSchema.index({ available: 1 });

module.exports = mongoose.model('Menu', menuSchema);
