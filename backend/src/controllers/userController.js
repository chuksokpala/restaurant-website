const { User, Menu } = require('../models');
const { sendSuccess } = require('../utils/response');
const AppError = require('../utils/AppError');

const getAllCustomers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    const [customers, total] = await Promise.all([
      User.find({ role: 'customer' }).sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments({ role: 'customer' }),
    ]);

    sendSuccess(res, 'Customers retrieved', customers, 200, {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) throw new AppError('User not found', 404);

    if (req.validated.name) user.name = req.validated.name;
    if (req.validated.phone !== undefined) user.phone = req.validated.phone;
    await user.save();

    sendSuccess(res, 'Profile updated', { user });
  } catch (error) {
    next(error);
  }
};

const getFavourites = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('favourites');
    sendSuccess(res, 'Favourites retrieved', user.favourites || []);
  } catch (error) {
    next(error);
  }
};

const toggleFavourite = async (req, res, next) => {
  try {
    const { menuId } = req.params;
    const menu = await Menu.findById(menuId);
    if (!menu) throw new AppError('Menu item not found', 404);

    const user = await User.findById(req.user._id);
    const index = user.favourites.findIndex((id) => id.toString() === menuId);

    if (index > -1) {
      user.favourites.splice(index, 1);
      await user.save();
      sendSuccess(res, 'Removed from favourites', { favourited: false, favourites: user.favourites });
    } else {
      user.favourites.push(menuId);
      await user.save();
      sendSuccess(res, 'Added to favourites', { favourited: true, favourites: user.favourites });
    }
  } catch (error) {
    next(error);
  }
};

const getAddresses = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    sendSuccess(res, 'Addresses retrieved', user.addresses || []);
  } catch (error) {
    next(error);
  }
};

const addAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (req.validated.isDefault) {
      user.addresses.forEach((a) => { a.isDefault = false; });
    }
    user.addresses.push(req.validated);
    await user.save();
    sendSuccess(res, 'Address added', user.addresses, 201);
  } catch (error) {
    next(error);
  }
};

const deleteAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.addresses = user.addresses.filter((a) => a._id.toString() !== req.params.addressId);
    await user.save();
    sendSuccess(res, 'Address deleted', user.addresses);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllCustomers,
  updateProfile,
  getFavourites,
  toggleFavourite,
  getAddresses,
  addAddress,
  deleteAddress,
};
