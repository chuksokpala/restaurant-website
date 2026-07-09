const { Gallery } = require('../models');
const AppError = require('../utils/AppError');
const { uploadToCloudinary, deleteFromCloudinary } = require('./cloudinaryService');

const getNextDisplayOrder = async () => {
  const last = await Gallery.findOne().sort({ displayOrder: -1 }).select('displayOrder');
  return (last?.displayOrder ?? -1) + 1;
};

const getPublicGallery = async (filters = {}) => {
  const query = { isVisible: true };
  if (filters.category) query.category = filters.category;
  if (filters.search) {
    query.$text = { $search: filters.search };
  }

  return Gallery.find(query).sort({ displayOrder: 1, createdAt: -1 });
};

const getAllGallery = async (filters = {}, page = 1, limit = 24) => {
  const query = {};
  if (filters.category) query.category = filters.category;
  if (filters.isVisible === 'true') query.isVisible = true;
  if (filters.isVisible === 'false') query.isVisible = false;
  if (filters.search) {
    query.$or = [
      { title: { $regex: filters.search, $options: 'i' } },
      { description: { $regex: filters.search, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Gallery.find(query)
      .populate('uploadedBy', 'name email')
      .sort({ displayOrder: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Gallery.countDocuments(query),
  ]);

  return {
    items,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
  };
};

const getGalleryById = async (id) => {
  const item = await Gallery.findById(id).populate('uploadedBy', 'name email');
  if (!item) throw new AppError('Gallery image not found', 404);
  return item;
};

const createGalleryItem = async (data, file, userId) => {
  if (!file) throw new AppError('Image file is required', 400);
  if (!data.title || data.title.trim().length < 2) {
    throw new AppError('Title is required', 400);
  }

  const uploaded = await uploadToCloudinary(file.buffer, 'restaurant-gallery');
  const displayOrder =
    data.displayOrder !== undefined && data.displayOrder !== null && data.displayOrder !== ''
      ? Number(data.displayOrder)
      : await getNextDisplayOrder();

  return Gallery.create({
    title: data.title.trim(),
    description: data.description || '',
    category: data.category || 'restaurant',
    isVisible: data.isVisible !== undefined ? data.isVisible : true,
    displayOrder,
    imageUrl: uploaded.url,
    publicId: uploaded.publicId,
    uploadedBy: userId,
  });
};

const createMultipleGalleryItems = async (itemsMeta, files, userId) => {
  if (!files?.length) throw new AppError('At least one image is required', 400);

  const startOrder = await getNextDisplayOrder();
  const created = [];

  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    const meta = itemsMeta[i] || itemsMeta[0] || {};
    const uploaded = await uploadToCloudinary(file.buffer, 'restaurant-gallery');

    const item = await Gallery.create({
      title: meta.title || file.originalname.replace(/\.[^/.]+$/, ''),
      description: meta.description || '',
      category: meta.category || 'restaurant',
      isVisible: meta.isVisible !== undefined ? meta.isVisible : true,
      displayOrder: startOrder + i,
      imageUrl: uploaded.url,
      publicId: uploaded.publicId,
      uploadedBy: userId,
    });
    created.push(item);
  }

  return created;
};

const updateGalleryItem = async (id, data, file) => {
  const item = await getGalleryById(id);

  if (file) {
    if (item.publicId) await deleteFromCloudinary(item.publicId);
    const uploaded = await uploadToCloudinary(file.buffer, 'restaurant-gallery');
    item.imageUrl = uploaded.url;
    item.publicId = uploaded.publicId;
  }

  if (data.title !== undefined) item.title = data.title;
  if (data.description !== undefined) item.description = data.description;
  if (data.category !== undefined) item.category = data.category;
  if (data.isVisible !== undefined) item.isVisible = data.isVisible;
  if (data.displayOrder !== undefined) item.displayOrder = Number(data.displayOrder);

  await item.save();
  return item;
};

const deleteGalleryItem = async (id) => {
  const item = await getGalleryById(id);
  if (item.publicId) await deleteFromCloudinary(item.publicId);
  await item.deleteOne();
  return item;
};

const toggleVisibility = async (id, value) => {
  const item = await getGalleryById(id);
  item.isVisible = value !== undefined ? value : !item.isVisible;
  await item.save();
  return item;
};

const reorderGallery = async (orderedIds) => {
  if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
    throw new AppError('orderedIds array is required', 400);
  }

  const updates = orderedIds.map((id, index) =>
    Gallery.findByIdAndUpdate(id, { displayOrder: index }, { new: true })
  );

  await Promise.all(updates);
  return Gallery.find({ _id: { $in: orderedIds } }).sort({ displayOrder: 1 });
};

const bulkDelete = async (ids) => {
  if (!Array.isArray(ids) || ids.length === 0) {
    throw new AppError('ids array is required', 400);
  }

  const items = await Gallery.find({ _id: { $in: ids } });
  await Promise.all(items.map((item) => deleteFromCloudinary(item.publicId)));
  await Gallery.deleteMany({ _id: { $in: ids } });
  return { deleted: items.length };
};

const bulkVisibility = async (ids, isVisible) => {
  if (!Array.isArray(ids) || ids.length === 0) {
    throw new AppError('ids array is required', 400);
  }

  await Gallery.updateMany({ _id: { $in: ids } }, { isVisible: !!isVisible });
  return Gallery.find({ _id: { $in: ids } }).sort({ displayOrder: 1 });
};

module.exports = {
  getPublicGallery,
  getAllGallery,
  getGalleryById,
  createGalleryItem,
  createMultipleGalleryItems,
  updateGalleryItem,
  deleteGalleryItem,
  toggleVisibility,
  reorderGallery,
  bulkDelete,
  bulkVisibility,
};
