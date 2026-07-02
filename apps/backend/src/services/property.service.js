const Property = require('../models/Property');
const PropertySettings = require('../models/PropertySettings');
const PropertyPhoto = require('../models/PropertyPhoto');
const ImageKitService = require('./imagekit.service');
const { enforceQuota } = require('./quota.service');

const create = async ({ ownerId, name, address, description, timezone, facilities }) => {
  await enforceQuota(ownerId, 'property');
  const property = await Property.create({
    owner_id: ownerId,
    name,
    address,
    description,
    timezone: timezone || 'Asia/Jakarta',
    facilities: facilities || [],
  });
  await PropertySettings.create({ property_id: property._id });
  return property;
};

const list = async ({ ownerId = null, securityUserId = null, page, limit, skip, sort, search }) => {
  const query = { is_deleted: false };
  if (ownerId) query.owner_id = ownerId;
  if (securityUserId) query.security_ids = securityUserId;
  if (search) query.name = new RegExp(search, 'i');
  const [data, total] = await Promise.all([
    Property.find(query).sort(sort).skip(skip).limit(limit),
    Property.countDocuments(query),
  ]);
  return { data, total };
};

const findById = async (id) => Property.findOne({ _id: id, is_deleted: false });

const update = async (id, updates) => Property.findByIdAndUpdate(id, updates, { new: true });

const softDelete = async (id) => Property.findByIdAndUpdate(id, { is_deleted: true, deleted_at: new Date() });

const getSettings = async (propertyId) => PropertySettings.findOne({ property_id: propertyId });

const updateSettings = async (propertyId, updates) =>
  PropertySettings.findOneAndUpdate({ property_id: propertyId }, updates, { new: true, upsert: true });

const getPhotos = async (propertyId) =>
  PropertyPhoto.find({ property_id: propertyId, is_deleted: false }).sort({ order: 1, created_at: 1 });

const uploadPhoto = async ({ propertyId, buffer, originalname, uploadedBy }) => {
  const count = await PropertyPhoto.countDocuments({ property_id: propertyId, is_deleted: false });
  if (count >= 10) throw { statusCode: 422, message: 'Maksimal 10 foto per properti.', code: 'PHOTO_LIMIT' };

  const result = await ImageKitService.uploadFile({
    buffer,
    fileName: `property-${propertyId}-${Date.now()}-${originalname}`,
    folder: '/kosanku/properties',
  });
  if (!result.success) throw { statusCode: 500, message: 'Gagal mengunggah foto.', code: 'UPLOAD_FAILED' };

  return PropertyPhoto.create({
    property_id: propertyId,
    url: result.url,
    file_id: result.fileId,
    order: count,
    uploaded_by: uploadedBy,
  });
};

const deletePhoto = async (propertyId, photoId) => {
  const photo = await PropertyPhoto.findOne({ _id: photoId, property_id: propertyId, is_deleted: false });
  if (!photo) throw { statusCode: 404, message: 'Foto tidak ditemukan.', code: 'NOT_FOUND' };
  await ImageKitService.deleteFile(photo.file_id);
  return PropertyPhoto.findByIdAndUpdate(photoId, { is_deleted: true, deleted_at: new Date() });
};

module.exports = { create, list, findById, update, softDelete, getSettings, updateSettings, getPhotos, uploadPhoto, deletePhoto };
