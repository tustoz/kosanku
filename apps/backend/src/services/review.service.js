const Review = require('../models/Review');
const PropertySettings = require('../models/PropertySettings');
const Tenant = require('../models/Tenant');

const create = async ({ tenantId, roomId, propertyId, ownerId, rating, comment, isAnonymous }) => {
  const settings = await PropertySettings.findOne({ property_id: propertyId });
  if (!settings || !settings.feature_review_enabled) {
    throw { statusCode: 403, message: 'Fitur review tidak diaktifkan untuk properti ini.', code: 'FEATURE_DISABLED' };
  }

  const tenant = await Tenant.findOne({ _id: tenantId, status: 'checked_out', is_deleted: false });
  if (!tenant) throw { statusCode: 422, message: 'Review hanya bisa diberikan setelah checkout.', code: 'NOT_ELIGIBLE' };

  const existing = await Review.findOne({ tenant_id: tenantId, room_id: roomId, is_deleted: false });
  if (existing) throw { statusCode: 409, message: 'Anda sudah memberikan review untuk kamar ini.', code: 'ALREADY_REVIEWED' };

  return Review.create({ tenant_id: tenantId, room_id: roomId, property_id: propertyId, owner_id: ownerId, rating, comment, is_anonymous: isAnonymous || false });
};

const list = async ({ propertyId, roomId, page, limit, skip, sort }) => {
  const query = { is_deleted: false, is_visible: true };
  if (propertyId) query.property_id = propertyId;
  if (roomId) query.room_id = roomId;

  const [data, total] = await Promise.all([
    Review.find(query).sort(sort).skip(skip).limit(limit).populate('room_id', 'room_number'),
    Review.countDocuments(query),
  ]);
  return { data, total };
};

const softDelete = async (id) => Review.findByIdAndUpdate(id, { is_deleted: true, deleted_at: new Date() });

const toggleVisibility = async (id, isVisible) => Review.findByIdAndUpdate(id, { is_visible: isVisible }, { new: true });

module.exports = { create, list, softDelete, toggleVisibility };
