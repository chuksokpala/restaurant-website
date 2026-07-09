const authService = require('../services/authService');
const { User } = require('../models');
const { sendSuccess } = require('../utils/response');
const { setAuthCookies, clearAuthCookies } = require('../services/authService');

const register = async (req, res, next) => {
  try {
    const { user, accessToken, refreshToken } = await authService.register(req.validated);
    setAuthCookies(res, accessToken, refreshToken);
    sendSuccess(res, 'Registration successful', { user, accessToken }, 201);
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { user, accessToken, refreshToken } = await authService.login(req.validated);
    setAuthCookies(res, accessToken, refreshToken);
    sendSuccess(res, 'Login successful', { user, accessToken });
  } catch (error) {
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    await authService.logout(req.user._id);
    clearAuthCookies(res);
    sendSuccess(res, 'Logged out successfully');
  } catch (error) {
    next(error);
  }
};

const refresh = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken || req.body.refreshToken;
    const { user, accessToken, refreshToken: newRefresh } = await authService.refreshTokens(refreshToken);
    setAuthCookies(res, accessToken, newRefresh);
    sendSuccess(res, 'Token refreshed', { user, accessToken });
  } catch (error) {
    next(error);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate(
      'favourites',
      'title price image available'
    );
    sendSuccess(res, 'Profile retrieved', { user });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, logout, refresh, getProfile };
