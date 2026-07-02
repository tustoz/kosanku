const UserPermission = require('../models/UserPermission');
const { error } = require('../utils/apiResponse');

const checkPermission = (requiredPermission) => {
  return async (req, res, next) => {
    try {
      const userId = req.user.id;
      const userPermDoc = await UserPermission.findOne({ user_id: userId });
      const permissions = userPermDoc ? userPermDoc.permissions : [];

      if (!permissions.includes(requiredPermission)) {
        return error(
          res,
          'Anda tidak memiliki izin untuk melakukan aksi ini.',
          403,
          'FORBIDDEN'
        );
      }
      req.userPermissions = permissions;
      next();
    } catch (err) {
      next(err);
    }
  };
};

module.exports = checkPermission;
