const ReviewService = require('../services/review.service');
const { success, error, paginated } = require('../utils/apiResponse');
const getPagination = require('../utils/paginationHelper');

const create = async (req, res, next) => {
  try {
    const review = await ReviewService.create({
      tenantId: req.body.tenant_id,
      roomId: req.body.room_id,
      propertyId: req.body.property_id,
      ownerId: req.body.owner_id,
      rating: req.body.rating,
      comment: req.body.comment,
      isAnonymous: req.body.is_anonymous,
    });
    return success(res, review, 201);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, err.code);
    next(err);
  }
};

const list = async (req, res, next) => {
  try {
    const pagination = getPagination(req.query);
    const { data, total } = await ReviewService.list({ propertyId: req.query.property_id, roomId: req.query.room_id, ...pagination });
    return paginated(res, data, pagination.page, pagination.limit, total);
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    await ReviewService.softDelete(req.params.id);
    return success(res, null, 204);
  } catch (err) { next(err); }
};

const toggleVisibility = async (req, res, next) => {
  try {
    const review = await ReviewService.toggleVisibility(req.params.id, req.body.is_visible);
    return success(res, review);
  } catch (err) { next(err); }
};

module.exports = { create, list, remove, toggleVisibility };
