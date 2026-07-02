const TenantService = require('../services/tenant.service');
const { success, error, paginated } = require('../utils/apiResponse');
const getPagination = require('../utils/paginationHelper');

const create = async (req, res, next) => {
  try {
    const result = await TenantService.checkin({
      ownerId: req.user.id,
      propertyId: req.body.property_id,
      roomId: req.body.room_id,
      data: req.body,
      depositData: req.body.deposit_amount ? {
        amount: req.body.deposit_amount,
        payment_method: req.body.deposit_payment_method,
      } : null,
      createdBy: req.user.id,
    });
    return success(res, result, 201);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, err.code);
    next(err);
  }
};

const list = async (req, res, next) => {
  try {
    const pagination = getPagination(req.query);
    const ownerId = ['owner'].includes(req.user.role) ? req.user.id : undefined;
    const { data, total } = await TenantService.list({
      ownerId,
      propertyId: req.query.property_id,
      roomId: req.query.room_id,
      status: req.query.status,
      ...pagination,
      search: req.query.search,
    });
    return paginated(res, data, pagination.page, pagination.limit, total);
  } catch (err) { next(err); }
};

const getById = async (req, res, next) => {
  try {
    const tenant = await TenantService.findById(req.params.id);
    if (!tenant) return error(res, 'Penghuni tidak ditemukan.', 404, 'NOT_FOUND');
    return success(res, tenant);
  } catch (err) { next(err); }
};

const update = async (req, res, next) => {
  try {
    const tenant = await TenantService.update(req.params.id, req.body);
    return success(res, tenant);
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    await TenantService.softDelete(req.params.id);
    return success(res, null, 204);
  } catch (err) { next(err); }
};

const checkout = async (req, res, next) => {
  try {
    const tenant = await TenantService.checkout({
      tenantId: req.params.id,
      ownerId: req.user.id,
      checkoutData: req.body,
      processedBy: req.user.id,
    });
    return success(res, tenant);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, err.code);
    next(err);
  }
};

const addBlacklist = async (req, res, next) => {
  try {
    const result = await TenantService.blacklist({
      tenantId: req.params.id,
      ownerId: req.user.id,
      reason: req.body.reason,
      notes: req.body.notes,
      blacklistedBy: req.user.id,
    });
    return success(res, result);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, err.code);
    next(err);
  }
};

const removeBlacklist = async (req, res, next) => {
  try {
    await TenantService.removeBlacklist({ tenantId: req.params.id, ownerId: req.user.id });
    return success(res, null, 200);
  } catch (err) { next(err); }
};

const getDocuments = async (req, res, next) => {
  try {
    const docs = await TenantService.getDocuments(req.params.id);
    return success(res, docs);
  } catch (err) { next(err); }
};

const uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) return error(res, 'File tidak ditemukan.', 400, 'NO_FILE');
    const doc = await TenantService.uploadDocument({
      tenantId: req.params.id,
      type: req.body.type,
      buffer: req.file.buffer,
      originalname: req.file.originalname,
      uploadedBy: req.user.id,
    });
    return success(res, doc, 201);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, err.code);
    next(err);
  }
};

const deleteDocument = async (req, res, next) => {
  try {
    await TenantService.deleteDocument(req.params.id, req.params.docId);
    return success(res, { deleted: true }, 200);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, err.code);
    next(err);
  }
};

module.exports = {
  create, list, getById, update, remove, checkout, addBlacklist, removeBlacklist,
  getDocuments, uploadDocument, deleteDocument,
};
