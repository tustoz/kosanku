const Room = require('../models/Room');
const RoomPhoto = require('../models/RoomPhoto');
const Property = require('../models/Property');
const ImageKitService = require('./imagekit.service');
const { enforceQuota } = require('./quota.service');

const create = async ({ propertyId, ownerId, data }) => {
  const property = await Property.findOne({ _id: propertyId, is_deleted: false });
  if (!property) throw { statusCode: 404, message: 'Properti tidak ditemukan.', code: 'NOT_FOUND' };

  await enforceQuota(ownerId, 'room');

  const room = await Room.create({
    property_id: propertyId,
    owner_id: ownerId,
    is_sharing: (data.capacity || 1) > 1,
    ...data,
  });

  await Property.findByIdAndUpdate(propertyId, { $inc: { total_rooms: 1 } });
  return room;
};

const list = async ({ propertyId, ownerId, status, hasVacancy, page, limit, skip, sort }) => {
  const query = { is_deleted: false };
  if (propertyId) query.property_id = propertyId;
  if (ownerId) query.owner_id = ownerId;
  if (hasVacancy) query.status = { $in: ['available', 'occupied'] };
  else if (status) query.status = status;

  const [data, total] = await Promise.all([
    Room.find(query).populate('property_id', 'name').sort(sort).skip(skip).limit(limit),
    Room.countDocuments(query),
  ]);
  return { data, total };
};

const findById = async (id) => Room.findOne({ _id: id, is_deleted: false }).populate('property_id', 'name address');

const update = async (id, updates) => Room.findByIdAndUpdate(id, updates, { new: true });

const softDelete = async (id) => {
  const room = await Room.findById(id);
  if (!room) throw { statusCode: 404, message: 'Kamar tidak ditemukan.', code: 'NOT_FOUND' };
  await Room.findByIdAndUpdate(id, { is_deleted: true, deleted_at: new Date() });
  await Property.findByIdAndUpdate(room.property_id, { $inc: { total_rooms: -1 } });
};

const getPhotos = async (roomId) =>
  RoomPhoto.find({ room_id: roomId, is_deleted: false }).sort({ order: 1, created_at: 1 });

const uploadPhoto = async ({ roomId, propertyId, buffer, originalname, uploadedBy }) => {
  // Pastikan room ada & ambil property_id dari dokumen room (sumber kebenaran,
  // tidak bergantung pada route param yang bisa hilang).
  const room = await Room.findOne({ _id: roomId, is_deleted: false });
  if (!room) throw { statusCode: 404, message: 'Kamar tidak ditemukan.', code: 'NOT_FOUND' };
  const resolvedPropertyId = room.property_id || propertyId;

  const count = await RoomPhoto.countDocuments({ room_id: roomId, is_deleted: false });
  if (count >= 5) throw { statusCode: 422, message: 'Maksimal 5 foto per kamar.', code: 'PHOTO_LIMIT' };

  const result = await ImageKitService.uploadFile({
    buffer,
    fileName: `room-${roomId}-${Date.now()}-${originalname}`,
    folder: '/kosanku/rooms',
  });
  if (!result.success) throw { statusCode: 500, message: 'Gagal mengunggah foto.', code: 'UPLOAD_FAILED' };

  return RoomPhoto.create({
    room_id: roomId,
    property_id: resolvedPropertyId,
    url: result.url,
    file_id: result.fileId,
    order: count,
    uploaded_by: uploadedBy,
  });
};

const deletePhoto = async (roomId, photoId) => {
  const photo = await RoomPhoto.findOne({ _id: photoId, room_id: roomId, is_deleted: false });
  if (!photo) throw { statusCode: 404, message: 'Foto tidak ditemukan.', code: 'NOT_FOUND' };
  await ImageKitService.deleteFile(photo.file_id);
  return RoomPhoto.findByIdAndUpdate(photoId, { is_deleted: true, deleted_at: new Date() });
};

module.exports = { create, list, findById, update, softDelete, getPhotos, uploadPhoto, deletePhoto };
