const PropertyService = require('../services/property.service');
const { success, error, paginated } = require('../utils/apiResponse');
const getPagination = require('../utils/paginationHelper');

const create = async (req, res, next) => {
  try {
    const ownerId = req.body.owner_id || req.user.id;
    const property = await PropertyService.create({ ownerId, ...req.body });
    return success(res, property, 201);
  } catch (err) { next(err); }
};

const list = async (req, res, next) => {
  try {
    const pagination = getPagination(req.query);
    const ownerId = req.user.role === 'owner' ? req.user.id : undefined;
    const securityUserId = req.user.role === 'security' ? req.user.id : undefined;
    const { data, total } = await PropertyService.list({ ownerId, securityUserId, ...pagination, search: req.query.search });
    return paginated(res, data, pagination.page, pagination.limit, total);
  } catch (err) { next(err); }
};

const getById = async (req, res, next) => {
  try {
    const property = await PropertyService.findById(req.params.id);
    if (!property) return error(res, 'Properti tidak ditemukan.', 404, 'NOT_FOUND');
    return success(res, property);
  } catch (err) { next(err); }
};

const update = async (req, res, next) => {
  try {
    const property = await PropertyService.update(req.params.id, req.body);
    return success(res, property);
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    await PropertyService.softDelete(req.params.id);
    return success(res, null, 204);
  } catch (err) { next(err); }
};

const getSettings = async (req, res, next) => {
  try {
    const settings = await PropertyService.getSettings(req.params.id);
    return success(res, settings);
  } catch (err) { next(err); }
};

const updateSettings = async (req, res, next) => {
  try {
    const settings = await PropertyService.updateSettings(req.params.id, req.body);
    return success(res, settings);
  } catch (err) { next(err); }
};

const getPhotos = async (req, res, next) => {
  try {
    const photos = await PropertyService.getPhotos(req.params.id);
    return success(res, photos);
  } catch (err) { next(err); }
};

const uploadPhoto = async (req, res, next) => {
  try {
    if (!req.file) return error(res, 'File tidak ditemukan.', 400, 'NO_FILE');
    const photo = await PropertyService.uploadPhoto({
      propertyId: req.params.id,
      buffer: req.file.buffer,
      originalname: req.file.originalname,
      uploadedBy: req.user.id,
    });
    return success(res, photo, 201);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, err.code);
    next(err);
  }
};

const deletePhoto = async (req, res, next) => {
  try {
    await PropertyService.deletePhoto(req.params.id, req.params.photoId);
    return success(res, { deleted: true }, 200);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, err.code);
    next(err);
  }
};

const updateFacilities = async (req, res, next) => {
  try {
    const property = await PropertyService.update(req.params.id, { facilities: req.body.facilities });
    return success(res, property);
  } catch (err) { next(err); }
};

module.exports = { create, list, getById, update, remove, getSettings, updateSettings, getPhotos, uploadPhoto, deletePhoto, updateFacilities };
