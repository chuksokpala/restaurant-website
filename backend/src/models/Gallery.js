const mongoose = require('mongoose');
const { GALLERY_CATEGORIES } = require('../utils/constants');

const gallerySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    imageUrl: {
      type: String,
      required: [true, 'Image URL is required'],
    },
    publicId: {
      type: String,
      required: [true, 'Cloudinary public ID is required'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: GALLERY_CATEGORIES,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isVisible: {
      type: Boolean,
      default: true,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

gallerySchema.index({ category: 1, isVisible: 1, displayOrder: 1 });
gallerySchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Gallery', gallerySchema);
