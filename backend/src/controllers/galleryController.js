const galleryService = require('../services/galleryService');
const { sendSuccess } = require('../utils/response');

const getPublicGallery = async (req, res, next) => {
  try {
    const items = await galleryService.getPublicGallery(req.query);
    sendSuccess(res, 'Gallery images retrieved', items);
  } catch (error) {
    next(error);
  }
};

const getAllGallery = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 24;
    const result = await galleryService.getAllGallery(req.query, page, limit);
    sendSuccess(res, 'Gallery images retrieved', result.items, 200, result.pagination);
  } catch (error) {
    next(error);
  }
};

const getGalleryById = async (req, res, next) => {
  try {
    const item = await galleryService.getGalleryById(req.params.id);
    if (!item.isVisible && req.user?.role !== 'admin') {
      const AppError = require('../utils/AppError');
      throw new AppError('Gallery image not found', 404);
    }
    sendSuccess(res, 'Gallery image retrieved', item);
  } catch (error) {
    next(error);
  }
};

const createGallery = async (req, res, next) => {
  try {
    const files = req.files || [];
    const singleFile = req.file;

    // Multiple files upload
    if (files.length > 1) {
      let itemsMeta = [];
      if (req.body.items) {
        try {
          itemsMeta = typeof req.body.items === 'string' ? JSON.parse(req.body.items) : req.body.items;
        } catch {
          itemsMeta = [];
        }
      } else {
        itemsMeta = files.map((_, i) => ({
          title: req.body.title
            ? `${req.body.title}${files.length > 1 ? ` ${i + 1}` : ''}`
            : undefined,
          description: req.body.description,
          category: req.body.category || req.validated?.category,
          isVisible:
            req.validated?.isVisible !== undefined
              ? req.validated.isVisible
              : req.body.isVisible === 'true' || req.body.isVisible === true,
        }));
      }

      const created = await galleryService.createMultipleGalleryItems(
        itemsMeta,
        files,
        req.user._id
      );
      return sendSuccess(res, 'Gallery images uploaded', created, 201);
    }

    const file = singleFile || files[0];
    const data = {
      title: req.validated?.title || req.body.title,
      description: req.validated?.description ?? req.body.description,
      category: req.validated?.category || req.body.category,
      isVisible:
        req.validated?.isVisible !== undefined
          ? req.validated.isVisible
          : req.body.isVisible === 'true' || req.body.isVisible === true,
      displayOrder: req.validated?.displayOrder ?? req.body.displayOrder,
    };

    const item = await galleryService.createGalleryItem(data, file, req.user._id);
    sendSuccess(res, 'Gallery image uploaded', item, 201);
  } catch (error) {
    next(error);
  }
};

const updateGallery = async (req, res, next) => {
  try {
    const data = {
      title: req.validated?.title,
      description: req.validated?.description,
      category: req.validated?.category,
      isVisible: req.validated?.isVisible,
      displayOrder: req.validated?.displayOrder,
    };

    // Coerce string booleans from multipart
    if (req.body.isVisible !== undefined && data.isVisible === undefined) {
      data.isVisible = req.body.isVisible === 'true' || req.body.isVisible === true;
    }

    const item = await galleryService.updateGalleryItem(req.params.id, data, req.file);
    sendSuccess(res, 'Gallery image updated', item);
  } catch (error) {
    next(error);
  }
};

const deleteGallery = async (req, res, next) => {
  try {
    await galleryService.deleteGalleryItem(req.params.id);
    sendSuccess(res, 'Gallery image deleted');
  } catch (error) {
    next(error);
  }
};

const toggleVisibility = async (req, res, next) => {
  try {
    const value = req.validated?.value ?? req.body.value;
    const item = await galleryService.toggleVisibility(req.params.id, value);
    sendSuccess(res, 'Visibility updated', item);
  } catch (error) {
    next(error);
  }
};

const reorderGallery = async (req, res, next) => {
  try {
    const items = await galleryService.reorderGallery(req.validated.orderedIds);
    sendSuccess(res, 'Gallery reordered', items);
  } catch (error) {
    next(error);
  }
};

const bulkDelete = async (req, res, next) => {
  try {
    const result = await galleryService.bulkDelete(req.validated.ids);
    sendSuccess(res, 'Gallery images deleted', result);
  } catch (error) {
    next(error);
  }
};

const bulkVisibility = async (req, res, next) => {
  try {
    const items = await galleryService.bulkVisibility(req.validated.ids, req.validated.isVisible);
    sendSuccess(res, 'Visibility updated', items);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPublicGallery,
  getAllGallery,
  getGalleryById,
  createGallery,
  updateGallery,
  deleteGallery,
  toggleVisibility,
  reorderGallery,
  bulkDelete,
  bulkVisibility,
};
