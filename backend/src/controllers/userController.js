const { User } = require('../models');
const { sendSuccess } = require('../utils/response');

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

module.exports = { getAllCustomers };
