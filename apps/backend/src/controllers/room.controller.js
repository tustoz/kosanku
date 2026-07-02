const RoomService = require('../services/room.service');
const { success, error, paginated } = require('../utils/apiResponse');
const getPagination = require('../utils/paginationHelper');

const create = async (req, res, next) => {
  try {
    const room = await RoomService.create({
      propertyId: req.params.propertyId,
      ownerId: req.user.id,
      data: req.body,
    });
    return success(res, room, 201);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, err.code);
    next(err);
  }
};

const list = async (req, res, next) => {
  try {
    const pagination = getPagination(req.query);
    const { data, total } = await RoomService.list({
      propertyId: req.params.propertyId,
      ownerId: req.user.role === 'owner' ? req.user.id : undefined,
      status: req.query.status,
      hasVacancy: req.query.has_vacancy === 'true',
      ...pagination,
    });
    return paginated(res, data, pagination.page, pagination.limit, total);
  } catch (err) { next(err); }
};

const getById = async (req, res, next) => {
  try {
    const room = await RoomService.findById(req.params.id);
    if (!room) return error(res, 'Kamar tidak ditemukan.', 404, 'NOT_FOUND');
    return success(res, room);
  } catch (err) { next(err); }
};

const update = async (req, res, next) => {
  try {
    const room = await RoomService.update(req.params.id, req.body);
    return success(res, room);
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    await RoomService.softDelete(req.params.id);
    return success(res, null, 204);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, err.code);
    next(err);
  }
};

const getPhotos = async (req, res, next) => {
  try {
    const photos = await RoomService.getPhotos(req.params.id);
    return success(res, photos);
  } catch (err) { next(err); }
};

const uploadPhoto = async (req, res, next) => {
  try {
    if (!req.file) return error(res, 'File tidak ditemukan.', 400, 'NO_FILE');
    const photo = await RoomService.uploadPhoto({
      roomId: req.params.id,
      propertyId: req.params.propertyId,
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
    await RoomService.deletePhoto(req.params.id, req.params.photoId);
    return success(res, { deleted: true }, 200);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, err.code);
    next(err);
  }
};

module.exports = { create, list, getById, update, remove, getPhotos, uploadPhoto, deletePhoto };
