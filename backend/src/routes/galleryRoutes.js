const express = require('express');
const galleryController = require('../controllers/galleryController');
const { verifyToken, verifyAdmin, optionalAuth } = require('../middlewares/auth');
const { validateBody } = require('../middlewares/validate');
const upload = require('../middlewares/upload');
const {
  createGallerySchema,
  updateGallerySchema,
  toggleSchema,
  reorderGallerySchema,
  bulkGalleryIdsSchema,
  bulkVisibilitySchema,
} = require('../validators');

const router = express.Router();

// Public — visible images only
router.get('/', galleryController.getPublicGallery);

// Admin list (must be before /:id)
router.get('/admin/all', verifyToken, verifyAdmin, galleryController.getAllGallery);

// Admin bulk / reorder (must be before /:id)
router.patch(
  '/reorder',
  verifyToken,
  verifyAdmin,
  validateBody(reorderGallerySchema),
  galleryController.reorderGallery
);

router.post(
  '/bulk/delete',
  verifyToken,
  verifyAdmin,
  validateBody(bulkGalleryIdsSchema),
  galleryController.bulkDelete
);

router.post(
  '/bulk/visibility',
  verifyToken,
  verifyAdmin,
  validateBody(bulkVisibilitySchema),
  galleryController.bulkVisibility
);

router.patch(
  '/visibility/:id',
  verifyToken,
  verifyAdmin,
  validateBody(toggleSchema),
  galleryController.toggleVisibility
);

router.get('/:id', optionalAuth, galleryController.getGalleryById);

router.post(
  '/',
  verifyToken,
  verifyAdmin,
  upload.array('images', 20),
  validateBody(createGallerySchema),
  galleryController.createGallery
);

router.put(
  '/:id',
  verifyToken,
  verifyAdmin,
  upload.single('image'),
  validateBody(updateGallerySchema),
  galleryController.updateGallery
);

router.delete('/:id', verifyToken, verifyAdmin, galleryController.deleteGallery);

module.exports = router;
