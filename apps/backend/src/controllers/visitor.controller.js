const VisitorService = require('../services/visitor.service');
const { success, paginated } = require('../utils/apiResponse');
const getPagination = require('../utils/paginationHelper');

const create = async (req, res, next) => {
  try {
    const visitor = await VisitorService.create({ propertyId: req.body.property_id, data: req.body, recordedBy: req.user.id });
    return success(res, visitor, 201);
  } catch (err) { next(err); }
};

const list = async (req, res, next) => {
  try {
    const pagination = getPagination(req.query);
    const { data, total } = await VisitorService.list({ propertyId: req.query.property_id, date: req.query.date, ...pagination });
    return paginated(res, data, pagination.page, pagination.limit, total);
  } catch (err) { next(err); }
};

const getById = async (req, res, next) => {
  try {
    const visitor = await VisitorService.findById(req.params.id);
    return success(res, visitor);
  } catch (err) { next(err); }
};

const checkout = async (req, res, next) => {
  try {
    const visitor = await VisitorService.checkout(req.params.id);
    return success(res, visitor);
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    await VisitorService.softDelete(req.params.id, req.user.id);
    return success(res, null, 204);
  } catch (err) { next(err); }
};

module.exports = { create, list, getById, checkout, remove };
