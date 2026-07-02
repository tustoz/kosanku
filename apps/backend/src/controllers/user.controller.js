const UserService = require('../services/user.service');
const { success, error, paginated } = require('../utils/apiResponse');
const getPagination = require('../utils/paginationHelper');

const createOwner = async (req, res, next) => {
  try {
    const { user, tempPassword } = await UserService.createUser({
      role: 'owner',
      ...req.body,
      createdBy: req.user.id,
    });
    return success(res, { user, temp_password: tempPassword }, 201);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, err.code);
    next(err);
  }
};

const createSecurity = async (req, res, next) => {
  try {
    const { user, tempPassword } = await UserService.createUser({
      role: 'security',
      ...req.body,
      createdBy: req.user.id,
    });
    return success(res, { user, temp_password: tempPassword }, 201);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, err.code);
    next(err);
  }
};

const listOwners = async (req, res, next) => {
  try {
    const pagination = getPagination(req.query);
    const { data, total } = await UserService.getOwners({ ...pagination, search: req.query.search });
    return paginated(res, data, pagination.page, pagination.limit, total);
  } catch (err) { next(err); }
};

const listSecurities = async (req, res, next) => {
  try {
    const pagination = getPagination(req.query);
    const ownerId = req.user.role === 'owner' ? req.user.id : undefined;
    const { data, total } = await UserService.getSecurities({ ownerId, ...pagination, search: req.query.search });
    return paginated(res, data, pagination.page, pagination.limit, total);
  } catch (err) { next(err); }
};

const getUser = async (req, res, next) => {
  try {
    const user = await UserService.getUserById(req.params.id);
    if (!user) return error(res, 'User tidak ditemukan.', 404, 'NOT_FOUND');
    return success(res, user);
  } catch (err) { next(err); }
};

const updateUser = async (req, res, next) => {
  try {
    const user = await UserService.updateUser(req.params.id, req.body);
    return success(res, user);
  } catch (err) { next(err); }
};

const deleteUser = async (req, res, next) => {
  try {
    await UserService.deleteUser(req.params.id);
    return success(res, null, 204);
  } catch (err) { next(err); }
};

const suspendUser = async (req, res, next) => {
  try {
    const { suspend, reason } = req.body;
    const user = await UserService.suspendUser(req.params.id, suspend !== false, reason);
    return success(res, user);
  } catch (err) { next(err); }
};

const getMe = async (req, res, next) => {
  try {
    const user = await UserService.getUserById(req.user.id);
    return success(res, user);
  } catch (err) { next(err); }
};

const updateMe = async (req, res, next) => {
  try {
    const user = await UserService.updateUser(req.user.id, req.body);
    return success(res, user);
  } catch (err) { next(err); }
};

const changePassword = async (req, res, next) => {
  try {
    await UserService.changePassword(req.user.id, req.body.current_password, req.body.new_password);
    return success(res, null, 200);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, err.code);
    next(err);
  }
};

const changeLanguage = async (req, res, next) => {
  try {
    const user = await UserService.updateUser(req.user.id, { language_preference: req.body.language_preference });
    return success(res, user);
  } catch (err) { next(err); }
};

const updateFcmToken = async (req, res, next) => {
  try {
    await UserService.updateFcmToken(req.user.id, req.body.fcm_token);
    return success(res, null, 200);
  } catch (err) { next(err); }
};

const assignProperty = async (req, res, next) => {
  try {
    const Property = require('../models/Property');
    const { property_ids } = req.body;
    await Property.updateMany(
      { _id: { $in: property_ids } },
      { $addToSet: { security_ids: req.params.id } }
    );
    return success(res, null, 200);
  } catch (err) { next(err); }
};

module.exports = {
  createOwner, createSecurity, listOwners, listSecurities,
  getUser, updateUser, deleteUser, suspendUser,
  getMe, updateMe, changePassword, changeLanguage, updateFcmToken, assignProperty,
};
