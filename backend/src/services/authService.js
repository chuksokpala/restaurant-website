const { User } = require('../models');
const config = require('../config');
const { ROLES } = require('../utils/constants');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  cookieOptions,
} = require('../utils/jwt');
const AppError = require('../utils/AppError');

const setAuthCookies = (res, accessToken, refreshToken) => {
  res.cookie('accessToken', accessToken, {
    ...cookieOptions,
    maxAge: 15 * 60 * 1000,
  });
  res.cookie('refreshToken', refreshToken, cookieOptions);
};

const clearAuthCookies = (res) => {
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');
};

const generateAuthTokens = async (user) => {
  const accessToken = generateAccessToken(user._id, user.role);
  const refreshToken = generateRefreshToken(user._id);
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });
  return { accessToken, refreshToken };
};

const register = async ({ name, email, password, phone }) => {
  const existing = await User.findOne({ email });
  if (existing) throw new AppError('Email already registered', 400);

  const user = await User.create({
    name,
    email,
    password,
    phone,
    role: ROLES.CUSTOMER,
  });

  const tokens = await generateAuthTokens(user);
  return { user, ...tokens };
};

const login = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password +refreshToken');
  if (!user) throw new AppError('Invalid email or password', 401);

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw new AppError('Invalid email or password', 401);

  const tokens = await generateAuthTokens(user);
  user.password = undefined;
  return { user, ...tokens };
};

const refreshTokens = async (refreshToken) => {
  if (!refreshToken) throw new AppError('Refresh token required', 401);

  const decoded = verifyRefreshToken(refreshToken);
  const user = await User.findById(decoded.id).select('+refreshToken');
  if (!user || user.refreshToken !== refreshToken) {
    throw new AppError('Invalid refresh token', 401);
  }

  const tokens = await generateAuthTokens(user);
  return { user, ...tokens };
};

const logout = async (userId) => {
  await User.findByIdAndUpdate(userId, { refreshToken: null });
};

const seedAdmin = async () => {
  const existing = await User.findOne({ email: config.admin.email });
  if (existing) return;

  await User.create({
    name: config.admin.name,
    email: config.admin.email,
    password: config.admin.password,
    role: ROLES.ADMIN,
  });
  console.log(`Admin user seeded: ${config.admin.email}`);
};

module.exports = {
  setAuthCookies,
  clearAuthCookies,
  register,
  login,
  refreshTokens,
  logout,
  seedAdmin,
};
