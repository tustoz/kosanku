const AuditLog = require('../models/AuditLog');
const logger = require('../utils/logger');

const log = async ({ actorId, actorRole, action, resourceType, resourceId = null, changes = null, req = null }) => {
  try {
    await AuditLog.create({
      actor_id: actorId,
      actor_role: actorRole,
      action,
      resource_type: resourceType,
      resource_id: resourceId,
      changes,
      ip_address: req ? (req.ip || req.headers['x-forwarded-for']) : null,
      user_agent: req ? req.headers['user-agent'] : null,
    });
  } catch (err) {
    logger.error('AuditLog error:', err.message);
  }
};

const list = async ({ page, limit, skip, sort }) => {
  const [data, total] = await Promise.all([
    AuditLog.find().sort(sort).skip(skip).limit(limit).populate('actor_id', 'full_name email role'),
    AuditLog.countDocuments(),
  ]);
  return { data, total };
};

module.exports = { log, list };
