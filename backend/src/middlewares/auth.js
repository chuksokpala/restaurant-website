const { verifyAccessToken } = require('../utils/jwt');
const AppError = require('../utils/AppError');
const { User } = require('../models');
const { ROLES } = require('../utils/constants');

const verifyToken = async (req, res, next) => {
  try {
    let token = null;

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      return next(new AppError('Authentication required', 401));
    }

    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.id);

    if (!user) {
      return next(new AppError('User no longer exists', 401));
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

const verifyAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== ROLES.ADMIN) {
    return next(new AppError('Admin access required', 403));
  }
  next();
};

const verifyCustomer = (req, res, next) => {
  if (!req.user || req.user.role !== ROLES.CUSTOMER) {
    return next(new AppError('Customer access required', 403));
  }
  next();
};

const optionalAuth = async (req, res, next) => {
  try {
    let token = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (token) {
      const decoded = verifyAccessToken(token);
      const user = await User.findById(decoded.id);
      if (user) req.user = user;
    }
    next();
  } catch {
    next();
  }
};

module.exports = { verifyToken, verifyAdmin, verifyCustomer, optionalAuth };
