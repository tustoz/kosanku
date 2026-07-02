const Permission = require('../models/Permission');
const UserPermission = require('../models/UserPermission');
const AuditLogService = require('./auditLog.service');

const getAllPermissions = async () => {
  return Permission.find({ is_active: true }).sort({ module: 1, key: 1 });
};

const getUserPermissions = async (userId) => {
  const doc = await UserPermission.findOne({ user_id: userId });
  return doc ? doc.permissions : [];
};

const setPermissions = async ({ targetUserId, permissions, actorId, actorRole, req }) => {
  const before = await getUserPermissions(targetUserId);
  const doc = await UserPermission.findOneAndUpdate(
    { user_id: targetUserId },
    { user_id: targetUserId, permissions, granted_by: actorId, granted_at: new Date() },
    { upsert: true, new: true }
  );
  await AuditLogService.log({
    actorId,
    actorRole,
    action: 'permission:set',
    resourceType: 'user',
    resourceId: targetUserId,
    changes: { before, after: permissions },
    req,
  });
  return doc;
};

const grantPermissions = async ({ targetUserId, permissions: toGrant, actorId, actorRole, req }) => {
  const before = await getUserPermissions(targetUserId);
  const merged = [...new Set([...before, ...toGrant])];
  return setPermissions({ targetUserId, permissions: merged, actorId, actorRole, req });
};

const revokePermissions = async ({ targetUserId, permissions: toRevoke, actorId, actorRole, req }) => {
  const before = await getUserPermissions(targetUserId);
  const filtered = before.filter((p) => !toRevoke.includes(p));
  return setPermissions({ targetUserId, permissions: filtered, actorId, actorRole, req });
};

module.exports = { getAllPermissions, getUserPermissions, setPermissions, grantPermissions, revokePermissions };
