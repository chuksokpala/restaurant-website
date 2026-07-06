const { Menu } = require('../models');
const AppError = require('../utils/AppError');
const { uploadToCloudinary, deleteFromCloudinary } = require('./cloudinaryService');

const buildMenuQuery = (filters = {}) => {
  const query = {};

  if (filters.category) query.category = filters.category;
  if (filters.featured === 'true') query.featured = true;
  if (filters.bestSeller === 'true') query.bestSeller = true;
  if (filters.available === 'true') query.available = true;
  if (filters.available === 'false') query.available = false;
  if (filters.search) {
    query.$text = { $search: filters.search };
  }

  return query;
};

const getAllMenus = async (filters = {}, page = 1, limit = 12) => {
  const query = buildMenuQuery(filters);
  const skip = (page - 1) * limit;

  const [menus, total] = await Promise.all([
    Menu.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Menu.countDocuments(query),
  ]);

  return {
    menus,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
};

const getMenuById = async (id) => {
  const menu = await Menu.findById(id);
  if (!menu) throw new AppError('Menu item not found', 404);
  return menu;
};

const searchMenus = async (search, page = 1, limit = 12) => {
  return getAllMenus({ search }, page, limit);
};

const getByCategory = async (category, page = 1, limit = 12) => {
  return getAllMenus({ category }, page, limit);
};

const getFeatured = async () => {
  return Menu.find({ featured: true, available: true }).sort({ createdAt: -1 }).limit(8);
};

const getBestSellers = async () => {
  return Menu.find({ bestSeller: true, available: true }).sort({ ratingAverage: -1 }).limit(8);
};

const createMenu = async (data, file) => {
  let image = { url: null, publicId: null };
  if (file) {
    image = await uploadToCloudinary(file.buffer);
  }

  const menu = await Menu.create({ ...data, image });
  return menu;
};

const updateMenu = async (id, data, file) => {
  const menu = await getMenuById(id);

  if (file) {
    if (menu.image?.publicId) {
      await deleteFromCloudinary(menu.image.publicId);
    }
    const image = await uploadToCloudinary(file.buffer);
    data.image = image;
  }

  Object.assign(menu, data);

  if (menu.stockQuantity === 0) {
    menu.available = false;
  }

  await menu.save();
  return menu;
};

const deleteMenu = async (id) => {
  const menu = await getMenuById(id);
  if (menu.image?.publicId) {
    await deleteFromCloudinary(menu.image.publicId);
  }
  await menu.deleteOne();
  return menu;
};

const toggleAvailability = async (id, value) => {
  const menu = await getMenuById(id);
  if (value !== undefined) {
    menu.available = value;
  } else {
    menu.available = !menu.available;
  }
  if (menu.stockQuantity === 0) menu.available = false;
  await menu.save();
  return menu;
};

const updateStock = async (id, stockQuantity) => {
  const menu = await getMenuById(id);
  menu.stockQuantity = stockQuantity;
  if (stockQuantity === 0) {
    menu.available = false;
  } else if (!menu.available && stockQuantity > 0) {
    menu.available = true;
  }
  await menu.save();
  return menu;
};

const toggleFeatured = async (id, value) => {
  const menu = await getMenuById(id);
  menu.featured = value !== undefined ? value : !menu.featured;
  await menu.save();
  return menu;
};

const toggleBestSeller = async (id, value) => {
  const menu = await getMenuById(id);
  menu.bestSeller = value !== undefined ? value : !menu.bestSeller;
  await menu.save();
  return menu;
};

const reduceStock = async (menuId, quantity) => {
  const menu = await Menu.findById(menuId);
  if (!menu) throw new AppError('Menu item not found', 404);
  if (!menu.available || menu.stockQuantity < quantity) {
    throw new AppError(`${menu.title} is out of stock or insufficient quantity`, 400);
  }
  menu.stockQuantity -= quantity;
  if (menu.stockQuantity === 0) menu.available = false;
  await menu.save();
  return menu;
};

const getInventorySummary = async () => {
  const [total, available, outOfStock, lowStock] = await Promise.all([
    Menu.countDocuments(),
    Menu.countDocuments({ available: true, stockQuantity: { $gt: 0 } }),
    Menu.countDocuments({ $or: [{ available: false }, { stockQuantity: 0 }] }),
    Menu.countDocuments({ stockQuantity: { $gt: 0, $lte: 10 } }),
  ]);

  return { total, available, outOfStock, lowStock };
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
  reduceStock,
  getInventorySummary,
};
