const AuthService = require('../services/auth.service');
const { success, error } = require('../utils/apiResponse');

const login = async (req, res, next) => {
  try {
    const { email, password, device_info } = req.body;
    const result = await AuthService.login({ email, password, deviceInfo: device_info, ip: req.ip });
    return success(res, result, 200);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, err.code);
    next(err);
  }
};

const logout = async (req, res, next) => {
  try {
    await AuthService.logout(req.user.id, req.body.refresh_token);
    return success(res, null, 200);
  } catch (err) { next(err); }
};

const refresh = async (req, res, next) => {
  try {
    const result = await AuthService.refresh(req.body.refresh_token);
    return success(res, result, 200);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, err.code);
    next(err);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    await AuthService.forgotPassword(req.body.email);
    return success(res, null, 200);
  } catch (err) { next(err); }
};

const resetPassword = async (req, res, next) => {
  try {
    await AuthService.resetPassword(req.body.token, req.body.password);
    return success(res, null, 200);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, err.code);
    next(err);
  }
};

const me = async (req, res, next) => {
  try {
    const user = await require('../services/user.service').getUserById(req.user.id);
    if (!user) return error(res, 'User tidak ditemukan.', 404, 'NOT_FOUND');
    const permissions = await require('../services/permission.service').getUserPermissions(req.user.id);
    return success(res, { ...user.toObject(), permissions });
  } catch (err) { next(err); }
};

module.exports = { login, logout, refresh, forgotPassword, resetPassword, me };
