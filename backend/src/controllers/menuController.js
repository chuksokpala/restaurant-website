const menuService = require('../services/menuService');
const { sendSuccess } = require('../utils/response');

const getAllMenus = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 12;
    const result = await menuService.getAllMenus(req.query, page, limit);
    sendSuccess(res, 'Menu items retrieved', result.menus, 200, result.pagination);
  } catch (error) {
    next(error);
  }
};

const getMenuById = async (req, res, next) => {
  try {
    const menu = await menuService.getMenuById(req.params.id);
    sendSuccess(res, 'Menu item retrieved', menu);
  } catch (error) {
    next(error);
  }
};

const searchMenus = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 12;
    const result = await menuService.searchMenus(req.query.q || req.query.search, page, limit);
    sendSuccess(res, 'Search results', result.menus, 200, result.pagination);
  } catch (error) {
    next(error);
  }
};

const getByCategory = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 12;
    const result = await menuService.getByCategory(req.params.category, page, limit);
    sendSuccess(res, 'Category items retrieved', result.menus, 200, result.pagination);
  } catch (error) {
    next(error);
  }
};

const getFeatured = async (req, res, next) => {
  try {
    const menus = await menuService.getFeatured();
    sendSuccess(res, 'Featured items retrieved', menus);
  } catch (error) {
    next(error);
  }
};

const getBestSellers = async (req, res, next) => {
  try {
    const menus = await menuService.getBestSellers();
    sendSuccess(res, 'Best sellers retrieved', menus);
  } catch (error) {
    next(error);
  }
};

const createMenu = async (req, res, next) => {
  try {
    const menu = await menuService.createMenu(req.validated, req.file);
    sendSuccess(res, 'Menu item created', menu, 201);
  } catch (error) {
    next(error);
  }
};

const updateMenu = async (req, res, next) => {
  try {
    const menu = await menuService.updateMenu(req.params.id, req.validated, req.file);
    sendSuccess(res, 'Menu item updated', menu);
  } catch (error) {
    next(error);
  }
};

const deleteMenu = async (req, res, next) => {
  try {
    await menuService.deleteMenu(req.params.id);
    sendSuccess(res, 'Menu item deleted');
  } catch (error) {
    next(error);
  }
};

const toggleAvailability = async (req, res, next) => {
  try {
    const menu = await menuService.toggleAvailability(req.params.id, req.validated?.value);
    sendSuccess(res, 'Availability updated', menu);
  } catch (error) {
    next(error);
  }
};

const updateStock = async (req, res, next) => {
  try {
    const menu = await menuService.updateStock(req.params.id, req.validated.stockQuantity);
    sendSuccess(res, 'Stock updated', menu);
  } catch (error) {
    next(error);
  }
};

const toggleFeatured = async (req, res, next) => {
  try {
    const menu = await menuService.toggleFeatured(req.params.id, req.validated?.value);
    sendSuccess(res, 'Featured status updated', menu);
  } catch (error) {
    next(error);
  }
};

const toggleBestSeller = async (req, res, next) => {
  try {
    const menu = await menuService.toggleBestSeller(req.params.id, req.validated?.value);
    sendSuccess(res, 'Best seller status updated', menu);
  } catch (error) {
    next(error);
  }
};

const getInventorySummary = async (req, res, next) => {
  try {
    const summary = await menuService.getInventorySummary();
    sendSuccess(res, 'Inventory summary retrieved', summary);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllMenus,
  getMenuById,
  searchMenus,
  getByCategory,
  getFeatured,
  getBestSellers,
  createMenu,
  updateMenu,
  deleteMenu,
  toggleAvailability,
  updateStock,
  toggleFeatured,
  toggleBestSeller,
  getInventorySummary,
};
