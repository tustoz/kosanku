const AuditLogService = require('../services/auditLog.service');
const { paginated, success } = require('../utils/apiResponse');
const getPagination = require('../utils/paginationHelper');
const AuditLog = require('../models/AuditLog');

const list = async (req, res, next) => {
  try {
    const pagination = getPagination(req.query);
    const { data, total } = await AuditLogService.list(pagination);
    return paginated(res, data, pagination.page, pagination.limit, total);
  } catch (err) { next(err); }
};

const getById = async (req, res, next) => {
  try {
    const log = await AuditLog.findById(req.params.id).populate('actor_id', 'full_name email role');
    return success(res, log);
  } catch (err) { next(err); }
};

module.exports = { list, getById };
