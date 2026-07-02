const PermissionService = require('../services/permission.service');
const { success } = require('../utils/apiResponse');

const listAll = async (req, res, next) => {
  try {
    const permissions = await PermissionService.getAllPermissions();
    return success(res, permissions);
  } catch (err) { next(err); }
};

const getUserPermissions = async (req, res, next) => {
  try {
    const permissions = await PermissionService.getUserPermissions(req.params.id);
    return success(res, permissions);
  } catch (err) { next(err); }
};

const setPermissions = async (req, res, next) => {
  try {
    const doc = await PermissionService.setPermissions({
      targetUserId: req.params.id,
      permissions: req.body.permissions,
      actorId: req.user.id,
      actorRole: req.user.role,
      req,
    });
    return success(res, doc);
  } catch (err) { next(err); }
};

const grantPermissions = async (req, res, next) => {
  try {
    const doc = await PermissionService.grantPermissions({
      targetUserId: req.params.id,
      permissions: req.body.permissions,
      actorId: req.user.id,
      actorRole: req.user.role,
      req,
    });
    return success(res, doc);
  } catch (err) { next(err); }
};

const revokePermissions = async (req, res, next) => {
  try {
    const doc = await PermissionService.revokePermissions({
      targetUserId: req.params.id,
      permissions: req.body.permissions,
      actorId: req.user.id,
      actorRole: req.user.role,
      req,
    });
    return success(res, doc);
  } catch (err) { next(err); }
};

module.exports = { listAll, getUserPermissions, setPermissions, grantPermissions, revokePermissions };
