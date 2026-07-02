const PackageService = require('../services/package.service');
const { success, error, paginated } = require('../utils/apiResponse');
const getPagination = require('../utils/paginationHelper');

const create = async (req, res, next) => {
  try {
    const pkg = await PackageService.create({
      propertyId: req.body.property_id,
      tenantId: req.body.tenant_id,
      roomId: req.body.room_id,
      data: req.body,
      buffer: req.file?.buffer,
      originalname: req.file?.originalname,
      receivedBy: req.user.id,
    });
    return success(res, pkg, 201);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, err.code);
    next(err);
  }
};

const list = async (req, res, next) => {
  try {
    const pagination = getPagination(req.query);
    const { data, total } = await PackageService.list({
      propertyId: req.query.property_id,
      tenantId: req.user.role === 'tenant' ? req.user.id : req.query.tenant_id,
      status: req.query.status,
      ...pagination,
    });
    return paginated(res, data, pagination.page, pagination.limit, total);
  } catch (err) { next(err); }
};

const getById = async (req, res, next) => {
  try {
    const pkg = await PackageService.findById(req.params.id);
    if (!pkg) return error(res, 'Paket tidak ditemukan.', 404, 'NOT_FOUND');
    return success(res, pkg);
  } catch (err) { next(err); }
};

const update = async (req, res, next) => {
  try {
    const pkg = await PackageService.updateStatus(req.params.id, req.body);
    return success(res, pkg);
  } catch (err) { next(err); }
};

const markPickedUp = async (req, res, next) => {
  try {
    const pkg = await PackageService.markPickedUp(req.params.id);
    return success(res, pkg);
  } catch (err) { next(err); }
};

module.exports = { create, list, getById, update, markPickedUp };
