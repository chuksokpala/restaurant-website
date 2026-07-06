const express = require('express');
const menuController = require('../controllers/menuController');
const { verifyToken, verifyAdmin } = require('../middlewares/auth');
const { validateBody } = require('../middlewares/validate');
const upload = require('../middlewares/upload');
const {
  createMenuSchema,
  updateMenuSchema,
  stockUpdateSchema,
  toggleSchema,
} = require('../validators');

const router = express.Router();

// Public routes
router.get('/', menuController.getAllMenus);
router.get('/search', menuController.searchMenus);
router.get('/featured', menuController.getFeatured);
router.get('/bestsellers', menuController.getBestSellers);
router.get('/category/:category', menuController.getByCategory);
router.get('/admin/inventory', verifyToken, verifyAdmin, menuController.getInventorySummary);
router.get('/:id', menuController.getMenuById);

// Admin routes
router.post(
  '/',
  verifyToken,
  verifyAdmin,
  upload.single('image'),
  validateBody(createMenuSchema),
  menuController.createMenu
);
router.put(
  '/:id',
  verifyToken,
  verifyAdmin,
  upload.single('image'),
  validateBody(updateMenuSchema),
  menuController.updateMenu
);
router.delete('/:id', verifyToken, verifyAdmin, menuController.deleteMenu);
router.patch(
  '/availability/:id',
  verifyToken,
  verifyAdmin,
  validateBody(toggleSchema),
  menuController.toggleAvailability
);
router.patch(
  '/stock/:id',
  verifyToken,
  verifyAdmin,
  validateBody(stockUpdateSchema),
  menuController.updateStock
);
router.patch(
  '/featured/:id',
  verifyToken,
  verifyAdmin,
  validateBody(toggleSchema),
  menuController.toggleFeatured
);
router.patch(
  '/bestseller/:id',
  verifyToken,
  verifyAdmin,
  validateBody(toggleSchema),
  menuController.toggleBestSeller
);
module.exports = router;
